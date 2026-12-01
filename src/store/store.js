import { defineStore } from 'pinia'

export const useStore = defineStore('main', {
    state: () => ({
        activePageBackoffice:null,
        backofficeLocation:[],
        backofficeWalk:[],
        backofficeQuestion:[],
        localStoreLocations:[],
        localStoreWalks:[],
        localStoreQuestions:[],
        localLastUpdatesLocations:[],
        localLastUpdatesQuestions:[],
        localLastUpdatesWalks:[],
    }),
    getters: {
        getActivePageBackoffice: (state) => state.activePageBackoffice,
        getBackofficeLocation: (state) => state.backofficeLocation,
        getBackofficeWalk: (state) => state.backofficeWalk,
        getBackofficeQuestion: (state) => state.backofficeQuestion,
        getLocalStoreLocations: (state) => state.localStoreLocations,
        getLocalStoreWalks: (state) => state.localStoreWalks,
        getLocalStoreQuestions: (state) => state.localStoreQuestions,
        getLastUpdatesLocations: (state) => state.localLastUpdatesLocations,
        getLastUpdatesWalks: (state) => state.localLastUpdatesWalks,
        getLastUpdatesQuestions: (state) => state.localLastUpdatesQuestions,
    },
    actions: {
        setActivePageBackoffice(props) {
            this.activePageBackoffice=props
        },
        deleteBackofficeLocation(props) {
            this.backofficeLocation=this.backofficeLocation.filter((item) => item.name !== props.name)
        },
        deleteBackofficeWalk(props) {
            this.backofficeWalk=this.backofficeWalk.filter((item) => item.name !== props.name)
        },
        deleteBackofficeQuestion(props) {
            this.backofficeQuestion=this.backofficeQuestion.filter((item) => item.name !== props.name)
        },
        setBackofficeLocation(props) {
            this.backofficeLocation=props
        },
        setBackofficeWalk(props) {
            this.backofficeWalk=props
        },
        setBackofficeQuestion(props) {
            this.backofficeQuestion=props
        },
        addLocationToStore(props) {
            this.localStoreLocations.push(props)
        },
        addWalkToStore(props) {
            this.localStoreWalks.push(props)
        },
        addQuestionToStore(props) {
            this.localStoreQuestions.push(props)
        },
        deleteLocationFromStore(props) {
            this.localStoreLocations=this.localStoreLocations.filter((item) => item.id !== props.id)
        },
        deleteWalkFromStore(props) {
            this.localStoreWalks=this.localStoreWalks.filter((item) => item.id !== props.id)
        },
        deleteQuestionFromStore(props) {
            this.localStoreQuestions=this.localStoreQuestions.filter((item) => item.id !== props.id)
        },
        setLocalLastUpdatesLocations(props) {
            this.localLastUpdatesLocations=props
        },
        setLocalLastUpdatesWalks(props) {
            this.localLastUpdatesWalks=props
        },
        setLocalLastUpdatesQuestions(props) {
            this.localLastUpdatesQuestions=props
        },
        // same as the former Vuex mutations: splice returns the removed items, so contents are kept
        deleteLocalLocations() {
            this.localStoreLocations=this.localStoreLocations.splice(0, this.localStoreLocations.length)
        },
        deleteLocalQuestions() {
            this.localStoreQuestions=this.localStoreQuestions.splice(0, this.localStoreQuestions.length)
        },
        deleteLocalWalks() {
            this.localStoreWalks=this.localStoreWalks.splice(0, this.localStoreWalks.length)
        },
    },
})
