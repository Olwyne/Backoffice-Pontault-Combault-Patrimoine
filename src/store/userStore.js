import { defineStore } from 'pinia'

export const useUserStore = defineStore('user', {
  state: () => ({
    user: {
      loggedIn: false,
      isVerified: false,
      datas: null
    }
  }),
  getters: {
    userName(state){
      if(state.user.datas && state.user.datas.firstName && state.user.datas.lastName)
        return state.user.datas.firstName + ' ' + state.user.datas.lastName
      return null
    },
    userFirstName(state){
      if(state.user.datas && state.user.datas.firstName)
        return state.user.datas.firstName
      return null
    },
    userLastName(state){
      if(state.user.datas && state.user.datas.lastName)
        return state.user.datas.lastName
      return null
    },
    userMail(state){
      if(state.user.datas && state.user.datas.email)
        return state.user.datas.email
      return null
    },
    userAddress(state){
      if(state.user.datas && state.user.datas.address)
        return state.user.datas.address
      return null
    },
    userCP(state){
      if(state.user.datas && state.user.datas.cp)
        return state.user.datas.cp
      return null
    },
    userCity(state){
      if(state.user.datas && state.user.datas.city)
        return state.user.datas.city
      return null
    },
    userHasAccess(state){
      if(state.user.datas)
        return state.user.datas.hasAccess
    },
  },
  actions: {
    fetchUser(user) {
      this.user.loggedIn = user !== null;
      this.user.datas = user ? user : null;
    },
    setIsVerified(bool) {
      this.user.isVerified = bool
    }
  }
});
