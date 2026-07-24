const { isMock } = require('../config/db');
const mockDb = require('./mockDbStore');

/**
 * Creates a dynamic proxy for database models.
 * Intercepts method calls and properties to dynamically route them to either the
 * Mongoose model or the local JSON fallback store based on the active connection status.
 */
const createModelProxy = (modelName, mongooseModel) => {
  return new Proxy(mongooseModel, {
    get(target, prop) {
      const activeModel = isMock() ? mockDb[modelName] : mongooseModel;
      const value = activeModel[prop];
      
      if (typeof value === 'function') {
        return value.bind(activeModel);
      }
      return value;
    },
    // Support instantiating like new User() if needed
    construct(target, argumentsList) {
      const activeModel = isMock() ? mockDb[modelName] : mongooseModel;
      return Reflect.construct(activeModel, argumentsList);
    }
  });
};

module.exports = createModelProxy;
