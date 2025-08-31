interface UserData {
  username: string;
  imageSignature: string;
  imageData: string; // base64 encoded image
  poseId: string; // ID of the pose used for registration
  createdAt: Date;
}

class StorageManager {
  private dbName = 'PoseAuthDB';
  private dbVersion = 1;
  private storeName = 'users';
  private db: IDBDatabase | null = null;

  private async openDB(): Promise<IDBDatabase> {
    if (this.db) {
      return this.db;
    }

    return new Promise((resolve, reject) => {
      const request = indexedDB.open(this.dbName, this.dbVersion);

      request.onerror = () => {
        console.error('IndexedDB error:', request.error);
        reject(request.error);
      };
      
      request.onsuccess = () => {
        this.db = request.result;
        console.log('IndexedDB opened successfully');
        resolve(request.result);
      };

      request.onupgradeneeded = (event) => {
        const db = (event.target as IDBOpenDBRequest).result;
        console.log('Upgrading IndexedDB schema');
        if (!db.objectStoreNames.contains(this.storeName)) {
          const store = db.createObjectStore(this.storeName, { keyPath: 'username' });
          store.createIndex('username', 'username', { unique: true });
          console.log('Created users object store');
        }
      };
    });
  }

  async saveUser(userData: UserData): Promise<void> {
    console.log('Saving user data:', { username: userData.username, createdAt: userData.createdAt });
    const db = await this.openDB();
    const transaction = db.transaction([this.storeName], 'readwrite');
    const store = transaction.objectStore(this.storeName);
    
    return new Promise((resolve, reject) => {
      const request = store.put(userData);
      request.onerror = () => {
        console.error('Error saving user:', request.error);
        reject(request.error);
      };
      request.onsuccess = () => {
        console.log('User saved successfully');
        resolve();
      };
    });
  }

  async getUser(username: string): Promise<UserData | null> {
    console.log('Getting user:', username);
    const db = await this.openDB();
    const transaction = db.transaction([this.storeName], 'readonly');
    const store = transaction.objectStore(this.storeName);
    
    return new Promise((resolve, reject) => {
      const request = store.get(username);
      request.onerror = () => {
        console.error('Error getting user:', request.error);
        reject(request.error);
      };
      request.onsuccess = () => {
        const result = request.result || null;
        console.log('User retrieved:', result ? { username: result.username } : 'Not found');
        resolve(result);
      };
    });
  }

  async userExists(username: string): Promise<boolean> {
    const user = await this.getUser(username);
    const exists = user !== null;
    console.log('User exists check:', username, exists);
    return exists;
  }

  async getAllUsers(): Promise<UserData[]> {
    console.log('Getting all users');
    const db = await this.openDB();
    const transaction = db.transaction([this.storeName], 'readonly');
    const store = transaction.objectStore(this.storeName);
    
    return new Promise((resolve, reject) => {
      const request = store.getAll();
      request.onerror = () => {
        console.error('Error getting all users:', request.error);
        reject(request.error);
      };
      request.onsuccess = () => {
        const result = request.result;
        console.log('All users retrieved:', result.length, 'users');
        resolve(result);
      };
    });
  }

  // Method to clear all data (for testing/debugging)
  async clearAllData(): Promise<void> {
    console.log('Clearing all user data');
    const db = await this.openDB();
    const transaction = db.transaction([this.storeName], 'readwrite');
    const store = transaction.objectStore(this.storeName);
    
    return new Promise((resolve, reject) => {
      const request = store.clear();
      request.onerror = () => {
        console.error('Error clearing data:', request.error);
        reject(request.error);
      };
      request.onsuccess = () => {
        console.log('All data cleared successfully');
        resolve();
      };
    });
  }
}

export const storageManager = new StorageManager();
export type { UserData };