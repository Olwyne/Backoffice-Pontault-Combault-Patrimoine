<template>
    <div>
        <a>
            <div class="baladeBox row">
                <div class="thumbnailSize col-5">
                    <img class="baladeThumbnail" v-bind:src="photo" />
                </div>
                <div class="baladeInfo col-7 d-flex flex-column justify-content-between">
                    <div class="baladeTitle">{{question.name}}</div>
                     <div class="baladeTitle">{{question.location}}</div>
                    <div class="d-flex justify-content-between">
                        <div class="baladeDistance d-flex">
                        </div>
                        <div class="baladeDuration d-flex">
                        </div>
                         <div @click="setActivePageBackoffice('FormChangeQuestion'), setBackofficeQuestion(question)"  class="modif" style="cursor: pointer;"><img src="../../../img/pen.svg" /></div>
                        <div @click="removeQuestion(question.name)" class="delete2" style="cursor: pointer;"><img src="../../../img/garbage-blue.svg" /></div>
                    </div>
                </div>
            </div>
        </a>
    </div>

</template>

<script>
import { mapActions } from 'pinia'
import { useStore } from '../../../store/store'
import { get, query, ref, orderByKey, update, remove } from 'firebase/database'
import { db } from '../../../config/db'


    export default {
        name:'Questions',
        props:['question'],
        data() {
            return {
            documents: [],
            errors: [],
            toDelete:[],
            photo:null,
            location:[]
            }
        },
        methods: {
            ...mapActions(useStore, [
                'deleteBackofficeQuestion',
                'setActivePageBackoffice',
                'setBackofficeQuestion'
            ]),
            removeQuestion(name) {
                this.deleteBackofficeQuestion(this.question)
                 
                remove(ref(db, 'app/questions/'+name));
                let date=new Date().toLocaleString()
                var data={
                    walks : date
                }
                update(ref(db, 'app/lastUpdates'), data);
            },
            readLocations() {
                let self=this
                get(query(ref(db, 'app/locations/'), orderByKey()))
                .then(function(snapshot) {
                    snapshot.forEach(function(childSnapshot) {
                        if(childSnapshot.key==self.question.location){
                            self.location=(childSnapshot.val());
                            self.photo=self.location.photos
                        }
                    });
                });
            },
        },
        mounted:function(){
            this.readLocations()
        }
        
    }
</script>