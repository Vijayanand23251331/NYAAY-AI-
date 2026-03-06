import { MongoClient } from 'mongodb';
import { config } from '../config/config.js';

class MemoryCollection {
  constructor() {
    this._docs = [];
  }

  async insertOne(doc) {
    this._docs.push(doc);
    return { insertedId: doc._id };
  }

  async findOne(query) {
    for (const doc of this._docs) {
      if (this._matchQuery(doc, query)) {
        return { ...doc };
      }
    }
    return null;
  }

  find(query = {}) {
    const results = this._docs.filter(doc => this._matchQuery(doc, query));
    return {
      toArray: async () => results.map(d => ({ ...d })),
      sort: (field, direction = -1) => {
        results.sort((a, b) => {
          const aVal = a[field] || '';
          const bVal = b[field] || '';
          return direction === -1 ? (bVal > aVal ? 1 : -1) : (aVal > bVal ? 1 : -1);
        });
        return this.find(query);
      },
      limit: (n) => {
        results.splice(n);
        return this.find(query);
      }
    };
  }

  async updateOne(query, update) {
    const doc = await this.findOne(query);
    if (doc) {
      const idx = this._docs.findIndex(d => d._id.toString() === doc._id.toString());
      if (update.$set) {
        Object.assign(this._docs[idx], update.$set);
      }
      if (update.$inc) {
        for (const [key, val] of Object.entries(update.$inc)) {
          this._docs[idx][key] = (this._docs[idx][key] || 0) + val;
        }
      }
    }
  }

  async countDocuments(query = {}) {
    return this._docs.filter(doc => this._matchQuery(doc, query)).length;
  }

  _matchQuery(doc, query) {
    for (const [key, val] of Object.entries(query)) {
      if (typeof val === 'object' && val !== null && !Array.isArray(val) && !(val._bsontype === 'ObjectID')) {
        for (const [op, opVal] of Object.entries(val)) {
          if (op === '$in') {
            const docVal = doc[key];
            const hasMatch = Array.isArray(docVal) 
              ? docVal.some(v => opVal.includes(v))
              : opVal.includes(docVal);
            if (!hasMatch) return false;
          } else if (op === '$regex') {
            const regex = new RegExp(opVal, val.$options || '');
            if (!regex.test(String(doc[key] || ''))) return false;
          } else if (op === '$lte') {
            if (!((doc[key] || 0) <= opVal)) return false;
          } else if (op === '$gte') {
            if (!((doc[key] || 0) >= opVal)) return false;
          }
        }
      } else {
        if (doc[key]?.toString() !== val?.toString()) return false;
      }
    }
    return true;
  }
}

class MemoryDB {
  constructor() {
    this._collections = {};
  }

  collection(name) {
    if (!this._collections[name]) {
      this._collections[name] = new MemoryCollection();
    }
    return this._collections[name];
  }
}

export const connectDB = async () => {
  try {
    const client = new MongoClient(config.MONGO_URI, { serverSelectionTimeoutMS: 5000 });
    await client.connect();
    await client.db('admin').command({ ping: 1 });
    const db = client.db(config.MONGO_DB_NAME);
    console.log(`[DB] Connected to MongoDB: ${config.MONGO_DB_NAME}`);
    return db;
  } catch (error) {
    console.log(`[DB] MongoDB connection failed: ${error.message}`);
    console.log('[DB] Running with in-memory fallback for demo purposes');
    return new MemoryDB();
  }
};
