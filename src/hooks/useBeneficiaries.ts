import { 
  collection, 
  query, 
  where, 
  onSnapshot, 
  orderBy, 
  addDoc, 
  updateDoc, 
  deleteDoc, 
  doc, 
  serverTimestamp,
  Timestamp
} from 'firebase/firestore';
import { useEffect, useState } from 'react';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import { BeneficiaryRecord, AppUser } from '../types';

export function useBeneficiaries(profile: AppUser | null) {
  const [data, setData] = useState<BeneficiaryRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!profile) return;

    setLoading(true);
    let q;
    const collectionRef = collection(db, 'penerima_manfaat');

    if (profile.role === 'Korcam') {
      // Korcam sees all in the district
      q = query(
        collectionRef, 
        where('kecamatan', '==', profile.kecamatan),
        orderBy('created_at', 'desc')
      );
    } else {
      // SPPG sees their own
      q = query(
        collectionRef, 
        where('created_by', '==', profile.id),
        orderBy('created_at', 'desc')
      );
    }

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const records = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as BeneficiaryRecord[];
      setData(records);
      setLoading(false);
    }, (err) => {
      handleFirestoreError(err, OperationType.LIST, 'penerima_manfaat');
      setError(err.message);
      setLoading(false);
    });

    return () => unsubscribe();
  }, [profile]);

  const addRecord = async (record: Omit<BeneficiaryRecord, 'id' | 'created_by' | 'created_at' | 'updated_at'>) => {
    if (!profile) return;
    try {
      await addDoc(collection(db, 'penerima_manfaat'), {
        ...record,
        created_by: profile.id,
        created_at: serverTimestamp(),
        updated_at: serverTimestamp(),
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, 'penerima_manfaat');
    }
  };

  const updateRecord = async (id: string, record: Partial<BeneficiaryRecord>) => {
    try {
      const docRef = doc(db, 'penerima_manfaat', id);
      await updateDoc(docRef, {
        ...record,
        updated_at: serverTimestamp()
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `penerima_manfaat/${id}`);
    }
  };

  const deleteRecord = async (id: string) => {
    try {
      const docRef = doc(db, 'penerima_manfaat', id);
      await deleteDoc(docRef);
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `penerima_manfaat/${id}`);
    }
  };

  return { data, loading, error, addRecord, updateRecord, deleteRecord };
}
