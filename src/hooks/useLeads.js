// src/hooks/useLeads.js
import { useState, useEffect } from 'react'
import { collection, onSnapshot, query, orderBy, doc, updateDoc } from 'firebase/firestore'
import { db } from '../utils/firebase'

export function useLeads() {
  const [leads, setLeads]     = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError]     = useState(null)

  useEffect(() => {
    // Real-time listener — jab bhi Firestore mein data change ho
    // UI automatically update ho jaata hai
    const leadsQuery = query(
      collection(db, 'leads'),
      orderBy('timestamp', 'desc')
    )

    const unsubscribe = onSnapshot(
      leadsQuery,
      (snapshot) => {
        const data = snapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        }))
        
        setLeads(data)
        setLoading(false)
      },
      (err) => {
        console.error('Firestore error:', err)
        setError(err.message)
        setLoading(false)
      }
    )

    return () => unsubscribe()
  }, [])

  // Status update function
  const updateLeadStatus = async (leadId, newStatus) => {
    try {
      await updateDoc(doc(db, 'leads', leadId), { status: newStatus })
      return true
    } catch (err) {
      console.error('Update error:', err)
      return false
    }
  }

  return { leads, loading, error, updateLeadStatus }
}
