import { defineStore } from "pinia";
import { db } from "../db";
import type { ProviderProps } from "../type";

export interface ProviderState {
  providersItems: ProviderProps[];
}

const useProvidersStore = defineStore("providers", {
  state: (): ProviderState => ({
    providersItems: [],
  }),
  actions: {
    async fetchProviders() { 
      this.providersItems = await db.providers.toArray();
    }
  }
});

export default useProvidersStore;
