class InMemoryEventPublisher {
  constructor() {
    this.subscribers = new Map();
  }
  subscribe(eventName, handler) {
    const handlers = this.subscribers.get(eventName) || [];
    handlers.push(handler);
    this.subscribers.set(eventName, handlers);
  }
  async publish(event) {
    const handlers = this.subscribers.get(event.name) || [];
    await Promise.all(handlers.map((handler) => handler(event)));
  }
}

module.exports = { InMemoryEventPublisher };
