import { 
  collection, 
  doc, 
  setDoc, 
  addDoc, 
  getDocs, 
  query, 
  where, 
  orderBy, 
  limit, 
  Timestamp,
  updateDoc,
  increment,
  serverTimestamp,
  getDocFromServer,
  deleteDoc
} from 'firebase/firestore';
import { db, auth, handleFirestoreError } from '../lib/firebase';
import { FocusSession, Plant, OperationType, Task, Challenge, LeaderboardEntry, Achievement } from '../types';

export const productivityService = {
  async saveSession(session: Omit<FocusSession, 'id'>) {
    const path = `users/${session.userId}/sessions`;
    try {
      return await addDoc(collection(db, path), {
        ...session,
        startTime: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, path);
    }
  },

  async updateUserStats(userId: string, xpEarned: number, duration: number) {
    const path = `users/${userId}`;
    try {
      const userRef = doc(db, path);
      const snapshot = await getDocFromServer(userRef);
      if (!snapshot.exists()) return;
      
      const data = snapshot.data();
      const currentStreak = data.streak || { current: 0, max: 0, lastActiveDate: null };
      const currentXp = data.xp || 0;
      const currentTotalSessions = data.totalSessions || 0;
      const newXp = currentXp + xpEarned;
      const newTotalSessions = currentTotalSessions + 1;
      
      // Level every 100 XP
      const newLevel = Math.floor(newXp / 100) + 1;

      const now = new Date();
      const lastActive = currentStreak.lastActiveDate ? new Date(currentStreak.lastActiveDate) : null;
      
      let newStreak = currentStreak.current;
      const isSameDay = lastActive && now.toDateString() === lastActive.toDateString();
      const isNextDay = lastActive && new Date(now.getTime() - 86400000).toDateString() === lastActive.toDateString();

      if (!lastActive || isNextDay) {
        newStreak += 1;
      } else if (!isSameDay) {
        newStreak = 1;
      }

      const newMaxStreak = Math.max(newStreak, currentStreak.max || 0);

      const updateData = {
        xp: newXp,
        level: newLevel,
        totalSessions: newTotalSessions,
        "streak.current": newStreak,
        "streak.max": newMaxStreak,
        "streak.lastActiveDate": now.toISOString(),
        updatedAt: serverTimestamp(),
      };

      await updateDoc(userRef, updateData);

      // Sync to public leaderboard
      await setDoc(doc(db, 'leaderboard', userId), {
        uid: userId,
        displayName: data.displayName || 'Anonymous',
        photoURL: data.photoURL || null,
        xp: newXp,
        level: newLevel,
        streak: { current: newStreak, max: newMaxStreak },
        updatedAt: serverTimestamp(),
      }, { merge: true });

      // Check Achievements
      await this.checkAchievements(userId, {
        totalSessions: newTotalSessions,
        level: newLevel,
        maxStreak: newMaxStreak
      });

    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, path);
    }
  },

  async checkAchievements(userId: string, stats: { totalSessions: number, level: number, maxStreak: number }) {
    const achievementsToTrack = [
      { id: 'first_step', title: 'First Step', description: 'Complete your first focus session', icon: '🌱', condition: () => stats.totalSessions >= 1 },
      { id: 'focus_trainee', title: 'Focus Trainee', description: 'Complete 10 focus sessions', icon: '🧘', condition: () => stats.totalSessions >= 10 },
      { id: 'focus_master', title: 'Focus Master', description: 'Complete 50 focus sessions', icon: '🏆', condition: () => stats.totalSessions >= 50 },
      { id: 'streak_3', title: 'Consistent', description: 'Maintain a 3-day streak', icon: '🔥', condition: () => stats.maxStreak >= 3 },
      { id: 'streak_7', title: 'Dedicated', description: 'Maintain a 7-day streak', icon: '⚡', condition: () => stats.maxStreak >= 7 },
      { id: 'level_5', title: 'Power Focused', description: 'Reach Level 5', icon: '⭐️', condition: () => stats.level >= 5 },
      { id: 'level_10', title: 'Sage of Focus', description: 'Reach Level 10', icon: '👑', condition: () => stats.level >= 10 },
      { id: 'duel_warrior', title: 'Duel Warrior', description: 'Complete a focus duel with a friend', icon: '⚔️', condition: () => stats.totalSessions >= 1 }, // This could be more specific
    ];

    const currentAchPath = `users/${userId}/achievements`;
    try {
      const snap = await getDocs(collection(db, currentAchPath));
      const existingIds = new Set(snap.docs.map(doc => doc.id));

      for (const ach of achievementsToTrack) {
        if (ach.condition() && !existingIds.has(ach.id)) {
          await setDoc(doc(db, currentAchPath, ach.id), {
            id: ach.id,
            title: ach.title,
            description: ach.description,
            icon: ach.icon,
            unlockedAt: new Date().toISOString()
          });
        }
      }
    } catch (error) {
      console.error("Achievement check failed", error);
    }
  },

  async getAchievements(userId: string) {
    const path = `users/${userId}/achievements`;
    try {
      const snapshot = await getDocs(collection(db, path));
      return snapshot.docs.map(doc => doc.data() as Achievement);
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, path);
    }
  },

  async getLeaderboard() {
    const path = 'leaderboard';
    try {
      const q = query(collection(db, path), orderBy('xp', 'desc'), limit(20));
      const snapshot = await getDocs(q);
      return snapshot.docs.map((doc, index) => ({ 
        rank: index + 1, 
        ...(doc.data() as any)
      } as LeaderboardEntry));
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, path);
    }
  },

  async createChallenge(toId: string, toName: string, fromName: string, message: string) {
    const path = 'challenges';
    try {
      if (!auth.currentUser) return;
      return await addDoc(collection(db, path), {
        fromId: auth.currentUser.uid,
        fromName,
        toId,
        toName,
        message,
        status: 'pending',
        createdAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, path);
    }
  },

  async getChallenges(userId: string) {
    const path = 'challenges';
    try {
      const q = query(
        collection(db, path), 
        where('toId', '==', userId),
        orderBy('createdAt', 'desc')
      );
      const snapshot = await getDocs(q);
      return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Challenge));
    } catch (error) {
        // Fallback for missing indices or errors
        const q2 = query(collection(db, path), where('toId', '==', userId));
        const snapshot = await getDocs(q2);
        return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Challenge));
    }
  },

  async updateChallengeStatus(challengeId: string, status: 'accepted' | 'completed') {
    const path = `challenges/${challengeId}`;
    try {
      await updateDoc(doc(db, path), { status });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, path);
    }
  },

  async deleteChallenge(challengeId: string) {
    const path = `challenges/${challengeId}`;
    try {
      await deleteDoc(doc(db, path));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, path);
    }
  },

  async getSentChallenges(userId: string) {
    const path = 'challenges';
    try {
      const q = query(
        collection(db, path), 
        where('fromId', '==', userId),
        orderBy('createdAt', 'desc')
      );
      const snapshot = await getDocs(q);
      return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Challenge));
    } catch (error) {
        const q2 = query(collection(db, path), where('fromId', '==', userId));
        const snapshot = await getDocs(q2);
        return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Challenge));
    }
  },

  async getRecentSessions(userId: string, count: number = 100) {
    const path = `users/${userId}/sessions`;
    try {
      const q = query(
        collection(db, path),
        where('status', '==', 'completed'),
        orderBy('startTime', 'desc'),
        limit(count)
      );
      const snapshot = await getDocs(q);
      return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as FocusSession));
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, path);
    }
  },

  async getPlant(userId: string) {
    const path = `users/${userId}/plants`;
    try {
      const q = query(collection(db, path), limit(1));
      const snapshot = await getDocs(q);
      if (snapshot.empty) return null;
      return { id: snapshot.docs[0].id, ...snapshot.docs[0].data() } as Plant;
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, path);
    }
  },

  async updatePlantGrowth(userId: string, plantId: string, additionalTime: number) {
    const path = `users/${userId}/plants/${plantId}`;
    try {
      const plantRef = doc(db, path);
      const snapshot = await getDocFromServer(plantRef);
      if (!snapshot.exists()) return;
      
      const data = snapshot.data();
      const newTotalTime = (data.totalFocusTime || 0) + additionalTime;
      
      // Stage 1: 0 - 25 mins
      // Stage 2: 25 - 100 mins
      // Stage 3: 100 - 300 mins (5h)
      // Stage 4: 300 - 900 mins (15h)
      // Stage 5: 900+ mins
      const minutes = newTotalTime / 60;
      let newStage = 1;
      if (minutes >= 900) newStage = 5;
      else if (minutes >= 300) newStage = 4;
      else if (minutes >= 100) newStage = 3;
      else if (minutes >= 25) newStage = 2;

      await updateDoc(plantRef, {
        totalFocusTime: newTotalTime,
        stage: newStage
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, path);
    }
  },

  async createInitialPlant(userId: string) {
    const path = `users/${userId}/plants`;
    try {
      return await addDoc(collection(db, path), {
        userId,
        type: 'Sunflower',
        stage: 1,
        totalFocusTime: 0,
        createdAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, path);
    }
  },

  async getTasks(userId: string) {
    const path = `users/${userId}/tasks`;
    try {
      const q = query(
        collection(db, path), 
        orderBy('completed', 'asc'),
        orderBy('dueDate', 'asc'),
        orderBy('createdAt', 'desc')
      );
      const snapshot = await getDocs(q);
      return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Task));
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, path);
    }
  },

  async addTask(userId: string, title: string, dueDate: string | null = null) {
    const path = `users/${userId}/tasks`;
    try {
      return await addDoc(collection(db, path), {
        userId,
        title,
        completed: false,
        dueDate,
        createdAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, path);
    }
  },

  async toggleTask(userId: string, taskId: string, completed: boolean) {
    const path = `users/${userId}/tasks/${taskId}`;
    try {
      await updateDoc(doc(db, path), {
        completed: !completed,
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, path);
    }
  },

  async deleteTask(userId: string, taskId: string) {
    const path = `users/${userId}/tasks/${taskId}`;
    try {
      await deleteDoc(doc(db, path));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, path);
    }
  },

  async updateBlocklist(userId: string, blocklist: string[]) {
    const path = `users/${userId}`;
    try {
      await updateDoc(doc(db, path), { blocklist });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, path);
    }
  }
};
