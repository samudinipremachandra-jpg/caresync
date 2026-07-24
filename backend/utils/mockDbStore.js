const fs = require('fs');
const path = require('path');

const DB_FILE_PATH = path.join(__dirname, '..', 'data', 'db.json');

// Ensure data folder exists
const dataDir = path.dirname(DB_FILE_PATH);
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

// In-Memory Database State
let store = {
  users: [],
  patients: [],
  appointments: [],
  records: []
};

// Load data from file if exists
const loadData = () => {
  try {
    if (fs.existsSync(DB_FILE_PATH)) {
      const fileData = fs.readFileSync(DB_FILE_PATH, 'utf-8');
      store = JSON.parse(fileData);
      // Ensure all collections exist
      store.users = store.users || [];
      store.patients = store.patients || [];
      store.appointments = store.appointments || [];
      store.records = store.records || [];
    } else {
      saveData();
    }
  } catch (error) {
    console.error('Error loading mock database file, starting clean:', error);
  }
};

// Save data to file
const saveData = () => {
  try {
    fs.writeFileSync(DB_FILE_PATH, JSON.stringify(store, null, 2), 'utf-8');
  } catch (error) {
    console.error('Error saving mock database file:', error);
  }
};

loadData();

// Helper to check match
const matchQuery = (item, query) => {
  if (!query) return true;
  for (const key in query) {
    // Support nested queries if needed, or simple equality
    if (query[key] !== undefined) {
      if (item[key] !== query[key]) {
        return false;
      }
    }
  }
  return true;
};

// Query Builder to mimic Mongoose chainable queries
class MockQuery {
  constructor(data, collectionName) {
    this.data = data === undefined ? undefined : JSON.parse(JSON.stringify(data)); // Deep clone
    this.collectionName = collectionName;
  }

  populate(fields) {
    if (!this.data) return this;
    const isArray = Array.isArray(this.data);
    const items = isArray ? this.data : [this.data];

    const fieldsToPopulate = typeof fields === 'string' ? fields.split(' ') : [];

    items.forEach(item => {
      fieldsToPopulate.forEach(field => {
        // e.g. "patient" or "doctor"
        if (field === 'patient' && item.patient) {
          const patientId = typeof item.patient === 'object' ? item.patient._id : item.patient;
          const patient = store.patients.find(p => p._id === patientId);
          if (patient) {
            // Also populate user inside patient if possible
            const user = store.users.find(u => u._id === patient.user);
            item.patient = { ...patient, user };
          }
        }
        if (field === 'doctor' && item.doctor) {
          const doctorId = typeof item.doctor === 'object' ? item.doctor._id : item.doctor;
          const doctor = store.users.find(u => u._id === doctorId && u.role === 'doctor');
          if (doctor) {
            // strip password
            const { password, ...safeDoctor } = doctor;
            item.doctor = safeDoctor;
          }
        }
        if (field === 'user' && item.user) {
          const userId = typeof item.user === 'object' ? item.user._id : item.user;
          const user = store.users.find(u => u._id === userId);
          if (user) {
            const { password, ...safeUser } = user;
            item.user = safeUser;
          }
        }
      });
    });

    if (!isArray) {
      this.data = items[0];
    }
    return this;
  }

  sort(sortCriteria) {
    if (!Array.isArray(this.data) || !sortCriteria) return this;
    let key = '';
    let dir = 1;
    
    if (typeof sortCriteria === 'string') {
      if (sortCriteria.startsWith('-')) {
        key = sortCriteria.substring(1);
        dir = -1;
      } else {
        key = sortCriteria;
        dir = 1;
      }
    } else if (typeof sortCriteria === 'object') {
      key = Object.keys(sortCriteria)[0];
      dir = sortCriteria[key];
    }

    this.data.sort((a, b) => {
      const valA = a[key];
      const valB = b[key];
      if (valA < valB) return -1 * dir;
      if (valA > valB) return 1 * dir;
      return 0;
    });

    return this;
  }

  select(fields) {
    // Mock select logic, ignore for simplicity or strip password
    return this;
  }

  async exec() {
    return this.data;
  }

  // Allow using query directly as a promise
  then(onFulfilled, onRejected) {
    return Promise.resolve(this.data).then(onFulfilled, onRejected);
  }
}

// Database Mock API
const mockDb = {
  // Collection user operations
  User: {
    find: (query = {}) => {
      const res = store.users.filter(u => matchQuery(u, query));
      return new MockQuery(res, 'users');
    },
    findOne: (query = {}) => {
      const res = store.users.find(u => matchQuery(u, query));
      return new MockQuery(res, 'users');
    },
    findById: (id) => {
      const res = store.users.find(u => u._id === id);
      return new MockQuery(res, 'users');
    },
    create: async (data) => {
      const newUser = {
        _id: 'usr_' + Math.random().toString(36).substr(2, 9),
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        ...data
      };
      store.users.push(newUser);
      saveData();
      return newUser;
    },
    findByIdAndUpdate: async (id, update, options = {}) => {
      const index = store.users.findIndex(u => u._id === id);
      if (index === -1) return null;
      
      const updatedUser = {
        ...store.users[index],
        ...update,
        updatedAt: new Date().toISOString()
      };
      store.users[index] = updatedUser;
      saveData();
      return updatedUser;
    }
  },

  // Collection patient operations
  Patient: {
    find: (query = {}) => {
      const res = store.patients.filter(p => matchQuery(p, query));
      return new MockQuery(res, 'patients');
    },
    findOne: (query = {}) => {
      const res = store.patients.find(p => matchQuery(p, query));
      return new MockQuery(res, 'patients');
    },
    findById: (id) => {
      const res = store.patients.find(p => p._id === id);
      return new MockQuery(res, 'patients');
    },
    create: async (data) => {
      const newPatient = {
        _id: 'pat_' + Math.random().toString(36).substr(2, 9),
        vitalsHistory: [],
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        ...data
      };
      store.patients.push(newPatient);
      saveData();
      return newPatient;
    },
    findByIdAndUpdate: async (id, update, options = {}) => {
      const index = store.patients.findIndex(p => p._id === id);
      if (index === -1) return null;

      // Handle custom $push or standard updates
      let updatedPatient = { ...store.patients[index] };
      
      if (update.$push) {
        for (const key in update.$push) {
          updatedPatient[key] = updatedPatient[key] || [];
          // Add generated id for nested push
          const pushItem = typeof update.$push[key] === 'object' 
            ? { _id: 'vit_' + Math.random().toString(36).substr(2, 9), ...update.$push[key] }
            : update.$push[key];
          updatedPatient[key].push(pushItem);
        }
      } else {
        updatedPatient = {
          ...updatedPatient,
          ...update
        };
      }

      updatedPatient.updatedAt = new Date().toISOString();
      store.patients[index] = updatedPatient;
      saveData();
      return updatedPatient;
    }
  },

  // Collection appointment operations
  Appointment: {
    find: (query = {}) => {
      // support nested status checks or simple checks
      const res = store.appointments.filter(a => matchQuery(a, query));
      return new MockQuery(res, 'appointments');
    },
    findOne: (query = {}) => {
      const res = store.appointments.find(a => matchQuery(a, query));
      return new MockQuery(res, 'appointments');
    },
    findById: (id) => {
      const res = store.appointments.find(a => a._id === id);
      return new MockQuery(res, 'appointments');
    },
    create: async (data) => {
      const newAppointment = {
        _id: 'apt_' + Math.random().toString(36).substr(2, 9),
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        ...data
      };
      store.appointments.push(newAppointment);
      saveData();
      return newAppointment;
    },
    findByIdAndUpdate: async (id, update, options = {}) => {
      const index = store.appointments.findIndex(a => a._id === id);
      if (index === -1) return null;

      const updatedAppointment = {
        ...store.appointments[index],
        ...update,
        updatedAt: new Date().toISOString()
      };
      store.appointments[index] = updatedAppointment;
      saveData();
      return updatedAppointment;
    }
  },

  // Collection record operations
  Record: {
    find: (query = {}) => {
      const res = store.records.filter(r => matchQuery(r, query));
      return new MockQuery(res, 'records');
    },
    findOne: (query = {}) => {
      const res = store.records.find(r => matchQuery(r, query));
      return new MockQuery(res, 'records');
    },
    findById: (id) => {
      const res = store.records.find(r => r._id === id);
      return new MockQuery(res, 'records');
    },
    create: async (data) => {
      const newRecord = {
        _id: 'rec_' + Math.random().toString(36).substr(2, 9),
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        ...data
      };
      store.records.push(newRecord);
      saveData();
      return newRecord;
    },
    findByIdAndUpdate: async (id, update, options = {}) => {
      const index = store.records.findIndex(r => r._id === id);
      if (index === -1) return null;

      const updatedRecord = {
        ...store.records[index],
        ...update,
        updatedAt: new Date().toISOString()
      };
      store.records[index] = updatedRecord;
      saveData();
      return updatedRecord;
    }
  },

  reset: () => {
    store = {
      users: [],
      patients: [],
      appointments: [],
      records: []
    };
    saveData();
  }
};

module.exports = mockDb;
