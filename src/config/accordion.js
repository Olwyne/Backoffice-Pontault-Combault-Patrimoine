import { reactive } from 'vue'

// Shared by every collapsible section: opening one closes the others (former bootstrap-vue accordion="my-accordion")
export const accordion = reactive({ open: null })

export const accordionMethods = {
  isOpen(id) {
    return accordion.open === id
  },
  toggle(id) {
    accordion.open = accordion.open === id ? null : id
  },
}
