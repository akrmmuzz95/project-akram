
import { 
  collection, 
  getDocs, 
  addDoc, 
  updateDoc, 
  deleteDoc, 
  doc, 
  query, 
  orderBy, 
  limit,
  writeBatch
} from "firebase/firestore";
import { db } from "./firebase";
import { Product, Transaction } from "../types";

class FirestoreStore {
  private productsColl = collection(db, 'products');
  private transactionsColl = collection(db, 'transactions');

  async getProducts(): Promise<Product[]> {
    const snapshot = await getDocs(this.productsColl);
    return snapshot.docs.map(d => ({ id: d.id, ...d.data() } as Product));
  }

  async saveProduct(product: Product) {
    if (product.id && product.id.length > 5 && !isNaN(Number(product.id))) {
      // It's a new product or existing with temp id
      const { id, ...data } = product;
      await addDoc(this.productsColl, data);
    } else if (product.id) {
      const productRef = doc(db, 'products', product.id);
      const { id, ...data } = product;
      await updateDoc(productRef, data);
    } else {
      await addDoc(this.productsColl, product);
    }
  }

  async deleteProduct(id: string) {
    await deleteDoc(doc(db, 'products', id));
  }

  async getTransactions(): Promise<Transaction[]> {
    const q = query(this.transactionsColl, orderBy('timestamp', 'desc'), limit(50));
    const snapshot = await getDocs(q);
    return snapshot.docs.map(d => ({ id: d.id, ...d.data() } as Transaction));
  }

  async addTransaction(tx: Transaction) {
    const batch = writeBatch(db);
    
    // Add transaction record
    const { id, ...txData } = tx;
    const txRef = doc(this.transactionsColl);
    batch.set(txRef, txData);

    // Update stocks
    for (const item of tx.items) {
      const productRef = doc(db, 'products', item.id);
      batch.update(productRef, {
        stock: item.stock - item.quantity
      });
    }

    await batch.commit();
  }
}

export const store = new FirestoreStore();
