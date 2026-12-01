<template>
    <div class="container containerBackoffice" role="tablist">
        <div class="card mb-1">
            <div header-tag="header" class="p-1" role="tab">
                <div class="m-2 d-flex justify-content-between" block href="#" variant="info" role="button" tabindex="0" :aria-controls="'accordion-1'" :aria-expanded="isOpen('accordion-1') ? 'true' : 'false'" @click="toggle('accordion-1')" @keydown.enter.space.self.prevent="toggle('accordion-1')">
                    <h1>
                        Lieux <button @click="setActivePageBackoffice('FormAddLocation')" class="ms-1 btn btn-primary">Ajouter un lieu</button>
                    </h1>
                    <div class="d-flex flex-column justify-content-center">
                        <img class="down-icon" src="../../../img/down.png" />
                    </div>
                </div>
            </div>
            <div :id="'accordion-1'" class="collapse" :class="{ show: isOpen('accordion-1') }" role="tabpanel">
                <div class="card-body">
                    <LocationBoxBackoffice v-for="location in getBackofficeLocation" :key="location.name" :location='location'></LocationBoxBackoffice>
                </div>
            </div>
        </div>

        <div class="card mb-1">
            <div header-tag="header" class="p-1" role="tab">
                <div class="m-2 d-flex justify-content-between" block href="#" variant="info" role="button" tabindex="0" :aria-controls="'accordion-2'" :aria-expanded="isOpen('accordion-2') ? 'true' : 'false'" @click="toggle('accordion-2')" @keydown.enter.space.self.prevent="toggle('accordion-2')">
                    <h1>Balades <button @click="setActivePageBackoffice('FormAddWalk')" class="ms-1 btn btn-primary">Ajouter une balade</button></h1>
                    <div class="d-flex flex-column justify-content-center">
                        <img class="down-icon" src="../../../img/down.png" />
                    </div>
                </div>
            </div>
            <div :id="'accordion-2'" class="collapse" :class="{ show: isOpen('accordion-2') }" role="tabpanel">
                <div class="card-body">
                    <BaladeBoxBackoffice v-for="walk in getBackofficeWalk" :key="walk.name" :walk='walk'></BaladeBoxBackoffice>
                </div>
            </div>
        </div>

        <div class="card mb-1">
            <div header-tag="header" class="p-1" role="tab">
                <div class="m-2 d-flex justify-content-between" block href="#" variant="info" role="button" tabindex="0" :aria-controls="'accordion-3'" :aria-expanded="isOpen('accordion-3') ? 'true' : 'false'" @click="toggle('accordion-3')" @keydown.enter.space.self.prevent="toggle('accordion-3')">
                    <h1>
                        Questions <button @click="setActivePageBackoffice('FormAddQuestion')" class="ms-1 btn btn-primary">Ajouter une question</button>
                    </h1>
                    <div class="d-flex flex-column justify-content-center">
                        <img class="down-icon" src="../../../img/down.png" />
                    </div>
                </div>
            </div>
            <div :id="'accordion-3'" class="collapse" :class="{ show: isOpen('accordion-3') }" role="tabpanel">
                <div class="card-body">
                    <QuestionBoxBackoffice v-for="question in getBackofficeQuestion" :key="question.name" :question='question'></QuestionBoxBackoffice>
                </div>
            </div>
        </div>
    </div>
</template>

<script>
    // RecentDocuments.vue
    import { get, query, ref, orderByKey } from 'firebase/database'
    import { db } from '../../../config/db'
    import { mapActions, mapState } from 'pinia'
    import { useStore } from '../../../store/store'


    import LocationBoxBackoffice from './LocationBoxBackoffice'
    import BaladeBoxBackoffice from './BaladeBoxBackoffice'
    import QuestionBoxBackoffice from './QuestionBoxBackoffice'
    import FormDeleteLocation from './FormDeleteLocation'
    import FormAddLocation from './FormAddLocation'
    import FormAddWalk from './FormAddWalk'
    import FormDeleteWalk from './FormDeleteWalk'
    
    import { accordionMethods } from '../../../config/accordion'
    
    export default {
        name: "Backoffice",
        components: {
            FormDeleteLocation,
            FormAddLocation,
            FormAddWalk,
            FormDeleteWalk,
            LocationBoxBackoffice,
            BaladeBoxBackoffice,
            QuestionBoxBackoffice
        },
        data() {
            return {
                errors: [],
                locations: [],
                walks: [],
                questions:[]
            }
        },
        methods: {
            ...accordionMethods,
            ...mapActions(useStore, [
                'setActivePageBackoffice',
                'setBackofficeLocation',
                'setBackofficeWalk',
                'setBackofficeQuestion'
            ]),
            readLocations() {
                let self = this
                get(query(ref(db, 'app/locations/'), orderByKey()))
                    .then(function (snapshot) {
                        snapshot.forEach(function (childSnapshot) {
                            self.locations.push(childSnapshot.val());
                        });
                        self.setBackofficeLocation(self.locations)
                    });
            },
            readWalks() {
                let self = this
                get(query(ref(db, 'app/walks/'), orderByKey()))
                    .then(function (snapshot) {
                        snapshot.forEach(function (childSnapshot) {
                            self.walks.push(childSnapshot.val());
                        });
                        self.setBackofficeWalk(self.walks)

                    });
            },
            readQuestions() {
                let self = this
                get(query(ref(db, 'app/questions/'), orderByKey()))
                    .then(function (snapshot) {
                        snapshot.forEach(function (childSnapshot) {
                            self.questions.push(childSnapshot.val());
                        });
                        self.setBackofficeQuestion(self.questions)

                    });
            },

        },
        computed: {
            ...mapState(useStore, [
                'getBackofficeLocation',
                'getBackofficeWalk',
                'getBackofficeQuestion'
            ]),
        },
        mounted: function () {
            this.readLocations()
            this.readWalks()
            this.readQuestions()
        }
    }
</script>

<style>
    .down-icon {
        height: 1.5em;
        margin-right: 1em;
    }
    .containerBackoffice h1 {
        margin-left : 1em;
    }

    .containerBackoffice .btn-primary {
        background-color: #5b9bd5;
        border: none;
    }
     .containerBackoffice .btn-primary:active,  .containerBackoffice .btn-primary:focus,  .containerBackoffice .btn-primary:hover,  .containerBackoffice .btn-primary:active, .containerBackoffice .btn-primary:not(:disabled):not(.disabled):active {
        background-color: #42719a;
        border: none;
    }
</style>