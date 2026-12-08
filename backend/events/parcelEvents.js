const EventEmitter = require('events');

class ParcelEvents extends EventEmitter {}

// A single shared instance: the controller emits on it and the listener subscribes to it
const parcelEvents = new ParcelEvents();

module.exports = parcelEvents;
