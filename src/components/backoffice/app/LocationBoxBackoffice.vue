<template>
    <div>
        <a>
            <div class="baladeBox row">
                <div class="thumbnailSize col-5">
                    <img class="baladeThumbnail" v-bind:src="location.photos" />
                </div>
                <div class="baladeInfo col-7 d-flex flex-column justify-content-between">
                    <div class="baladeTitle">{{location.name}}</div>
                    <div class="d-flex justify-content-between">
                        <div class="baladeDistance d-flex">
                        </div>
                        <div class="baladeDuration d-flex">
                        </div>
                         <div @click="setActivePageBackoffice('FormChangeLocation'), setBackofficeLocation(location)"  class="modif" style="cursor: pointer;"><img src="../../../img/pen.svg" /></div>
                        <div @click="removeLocationCarnet(location.name)" class="delete2" style="cursor: pointer;"><img src="../../../img/garbage-blue.svg" /></div>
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
        name:'LieuCarnetBox',
        props:['location'],
        data() {
            return {
            documents: [],
            errors: [],
            toDelete:[]
            }
        },
        methods: {
            ...mapActions(useStore, [
                'deleteBackofficeLocation',
                'setActivePageBackoffice',
                'setBackofficeLocation'
            ]),
            removeLocationCarnet(name) {
                this.deleteBackofficeLocation(this.location)
                 
                remove(ref(db, 'app/locations/'+name)).then(() => {
                    let self=this
                    get(query(ref(db, 'app/walks/'), orderByKey())).then(function(snapshot) {
                        snapshot.forEach(function(childSnapshot) {
                            let present=childSnapshot.val()
                            let stored = present.locations
                            let tmp=0
                            stored.forEach(function(child){
                                   
                                    if(child==self.location.name){
                                        remove(ref(db, 'app/walks/'+present.name+'/locations/'+tmp));
                                         let date=new Date().toLocaleString()
                                        var data={
                                            locations : date,
                                            walks:date
                                        }
                                        update(ref(db, 'app/lastUpdates'), data);
                                    }else{
                                        tmp++
                                    }
                            })
                        });
                    });                    
                })
            },
            readWalks(){
                
            },

        },
        
    }
</script>