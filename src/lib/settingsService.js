import { auth, db } from './firebase';
import {
  collection,
  query,
  where,
  getDocs,
  getDoc,
  addDoc,
  updateDoc,
  deleteDoc,
  writeBatch,
  doc,
  serverTimestamp
} from 'firebase/firestore';
import {
  EmailAuthProvider,
  GoogleAuthProvider,
  reauthenticateWithCredential,
  reauthenticateWithPopup,
  updatePassword,
  deleteUser
} from 'firebase/auth';

/**
 * ✅ GET USER PREFERENCES
 */
export async function getUserPreferences(userId) {
  try {
    const q = query(
      collection(db, 'userPreferences'),
      where('userId', '==', userId)
    );
    
    const snapshot = await getDocs(q);
    
    if (!snapshot.empty) {
      return snapshot.docs[0].data();
    }
    
    return {
      language: 'en',
      notifications: true,
      theme: 'dark'
    };
    
  } catch (error) {
    console.error('Error getting preferences:', error);
    return {
      language: 'en',
      notifications: true,
      theme: 'dark'
    };
  }
}

/**
 * ✅ GET STORAGE USAGE (UPDATED - INCLUDES DRAFTS)
 */
export async function getStorageUsage(userId) {
  try {
    console.log('📊 Calculating storage usage for user:', userId);
    
    // Count analyses
    const analysesQuery = query(
      collection(db, 'analyses'),
      where('userId', '==', userId)
    );
    const analysesSnapshot = await getDocs(analysesQuery);
    
    // ✅ Count drafts
    const draftsQuery = query(
      collection(db, 'drafts'),
      where('userId', '==', userId)
    );
    const draftsSnapshot = await getDocs(draftsQuery);
    
    let totalSize = 0;
    
    // Calculate size from analyses
    analysesSnapshot.forEach(doc => {
      const data = doc.data();
      const docSize = new Blob([JSON.stringify(data)]).size;
      totalSize += docSize;
    });
    
    // ✅ Calculate size from drafts (PDFs are larger!)
    draftsSnapshot.forEach(doc => {
      const data = doc.data();
      // PDF base64 size
      if (data.pdfBase64) {
        totalSize += data.pdfBase64.length;
      }
      // Content size
      if (data.content) {
        totalSize += data.content.length;
      }
    });
    
    const totalCount = analysesSnapshot.size + draftsSnapshot.size;
    const sizeInMB = (totalSize / (1024 * 1024)).toFixed(2);
    
    console.log(`✅ Storage usage: ${totalCount} documents, ${sizeInMB} MB`);
    console.log(`   - Analyses: ${analysesSnapshot.size}`);
    console.log(`   - Drafts: ${draftsSnapshot.size}`);
    
    return {
      documentCount: totalCount,
      sizeInMB: parseFloat(sizeInMB),
      analysesCount: analysesSnapshot.size,
      draftsCount: draftsSnapshot.size
    };
    
  } catch (error) {
    console.error('❌ Error calculating storage usage:', error);
    return {
      documentCount: 0,
      sizeInMB: 0,
      analysesCount: 0,
      draftsCount: 0
    };
  }
}

/**
 * ✅ CLEAR CACHE
 */
export async function clearCache() {
  try {
    if (typeof window !== 'undefined') {
      // Preserve auth/session identity and language preference
      const keysToKeep = [
        'dashboardVisited',
        'isAuthenticated',
        'username',
        'userEmail',
        'lexi_language'
      ];
      const allKeys = Object.keys(localStorage);

      allKeys.forEach(key => {
        if (!keysToKeep.includes(key)) {
          localStorage.removeItem(key);
        }
      });

      sessionStorage.clear();

      if ('caches' in window) {
        const cacheNames = await window.caches.keys();
        await Promise.all(cacheNames.map(name => window.caches.delete(name)));
      }
    }

    console.log('✅ Cache cleared successfully');
    return { success: true };
  } catch (error) {
    console.error('❌ Error clearing cache:', error);
    throw error;
  }
}

/**
 * ✅ DELETE ALL DOCUMENTS (UPDATED - INCLUDES DRAFTS & CHUNKED BATCHES)
 */
export async function deleteAllDocuments(userId) {
  try {
    if (!db || !userId) {
      throw new Error('Database not initialized or user not signed in');
    }

    console.log('🗑️ Deleting all documents for user:', userId);

    const analysesQuery = query(
      collection(db, 'analyses'),
      where('userId', '==', userId)
    );
    const analysesSnapshot = await getDocs(analysesQuery);

    const draftsQuery = query(
      collection(db, 'drafts'),
      where('userId', '==', userId)
    );
    const draftsSnapshot = await getDocs(draftsQuery);

    const refsToDelete = [
      ...analysesSnapshot.docs.map(d => doc(db, 'analyses', d.id)),
      ...draftsSnapshot.docs.map(d => doc(db, 'drafts', d.id))
    ];

    // Commit in chunks of 450 to stay safely under Firestore's 500-op batch limit
    for (let i = 0; i < refsToDelete.length; i += 450) {
      const batch = writeBatch(db);
      refsToDelete.slice(i, i + 450).forEach(ref => batch.delete(ref));
      await batch.commit();
    }

    if (typeof window !== 'undefined') {
      [
        'current_document_analysis',
        'detailedSummary',
        'documentAnalysis',
        'uploadedDocument',
        'voiceSummaryUrl',
        'voiceSummaryScript',
        'voiceSummaryMetadata'
      ].forEach(key => sessionStorage.removeItem(key));
    }

    console.log(`✅ Deleted ${analysesSnapshot.size} analyses + ${draftsSnapshot.size} drafts`);
    return {
      success: true,
      deletedCount: refsToDelete.length
    };
  } catch (error) {
    console.error('❌ Error deleting all documents:', error);
    throw error;
  }
}

/**
 * ✅ UPDATE USER PREFERENCES
 */
export async function updateUserPreferences(userId, updates) {
  try {
    if (!db || !userId) return { success: false };

    const q = query(
      collection(db, 'userPreferences'),
      where('userId', '==', userId)
    );
    const snapshot = await getDocs(q);

    if (!snapshot.empty) {
      await updateDoc(doc(db, 'userPreferences', snapshot.docs[0].id), {
        ...updates,
        updatedAt: serverTimestamp()
      });
    } else {
      await addDoc(collection(db, 'userPreferences'), {
        userId,
        language: 'en',
        notifications: true,
        theme: 'dark',
        ...updates,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      });
    }

    return { success: true };
  } catch (error) {
    console.error('❌ Error updating user preferences:', error);
    throw error;
  }
}

/**
 * ✅ EXPORT ALL USER DATA AS JSON DOWNLOAD
 */
export async function exportUserData(userId) {
  try {
    if (!db || !userId) throw new Error('User not authenticated');

    const [userSnap, prefsSnap, analysesSnap, draftsSnap] = await Promise.all([
      getDoc(doc(db, 'users', userId)),
      getDocs(query(collection(db, 'userPreferences'), where('userId', '==', userId))),
      getDocs(query(collection(db, 'analyses'), where('userId', '==', userId))),
      getDocs(query(collection(db, 'drafts'), where('userId', '==', userId)))
    ]);

    const exportPayload = {
      exportedAt: new Date().toISOString(),
      user: userSnap.exists() ? userSnap.data() : null,
      preferences: prefsSnap.docs.map(d => d.data()),
      analyses: analysesSnap.docs.map(d => ({ id: d.id, ...d.data() })),
      drafts: draftsSnap.docs.map(d => {
        const { pdfBase64, ...rest } = d.data();
        return { id: d.id, ...rest, hasPdf: Boolean(pdfBase64) };
      })
    };

    if (typeof window !== 'undefined') {
      const blob = new Blob([JSON.stringify(exportPayload, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `lexi-export-${userId.slice(0, 8)}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    }

    return { success: true };
  } catch (error) {
    console.error('❌ Error exporting user data:', error);
    throw error;
  }
}

/**
 * ✅ CHANGE USER PASSWORD (WITH RE-AUTHENTICATION)
 */
export async function changePassword(currentPassword, newPassword) {
  try {
    const user = auth?.currentUser;
    if (!user || !user.email) {
      throw new Error('Please sign in first to change your password.');
    }

    const hasPasswordProvider = user.providerData?.some(p => p.providerId === 'password');
    if (!hasPasswordProvider) {
      throw new Error('Password change is only available for email/password accounts (this account uses Google sign-in).');
    }

    const credential = EmailAuthProvider.credential(user.email, currentPassword);
    await reauthenticateWithCredential(user, credential);
    await updatePassword(user, newPassword);
    return { success: true };
  } catch (error) {
    console.error('❌ Error changing password:', error);
    throw error;
  }
}

/**
 * ✅ DELETE USER ACCOUNT & DATA (WITH RE-AUTHENTICATION)
 */
export async function deleteAccount(password) {
  try {
    const user = auth?.currentUser;
    if (!user) {
      throw new Error('Please sign in first to delete your account.');
    }

    const hasPasswordProvider = user.providerData?.some(p => p.providerId === 'password');
    if (hasPasswordProvider) {
      if (!user.email || !password) {
        throw new Error('Please enter your password to confirm account deletion.');
      }
      const credential = EmailAuthProvider.credential(user.email, password);
      await reauthenticateWithCredential(user, credential);
    } else {
      await reauthenticateWithPopup(user, new GoogleAuthProvider());
    }

    await deleteAllDocuments(user.uid);

    // Also delete userPreferences documents and users/{uid}
    const prefsSnap = await getDocs(
      query(collection(db, 'userPreferences'), where('userId', '==', user.uid))
    );
    await Promise.all(
      prefsSnap.docs.map(d => deleteDoc(doc(db, 'userPreferences', d.id)).catch(() => {}))
    );
    await deleteDoc(doc(db, 'users', user.uid)).catch(() => {});

    await deleteUser(user);

    if (typeof window !== 'undefined') {
      localStorage.removeItem('isAuthenticated');
      localStorage.removeItem('username');
      localStorage.removeItem('userEmail');
      sessionStorage.clear();
    }

    return { success: true };
  } catch (error) {
    console.error('❌ Error deleting account:', error);
    throw error;
  }
}