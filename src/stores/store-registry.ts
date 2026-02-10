type ResetFunction = () => void;

class StoreRegistry {
  private resetFunctions: ResetFunction[] = [];

  register(resetFn: ResetFunction) {
    this.resetFunctions.push(resetFn);
  }

  resetAll() {
    this.resetFunctions.forEach((fn) => fn());
  }
}

export const storeRegistry = new StoreRegistry();
