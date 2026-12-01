<template>
    <div class="formDeleteLocation">
        <h1>Suppression d'un lieu</h1>
        <form id="DeleteLocation" @submit="checkFormDelete" novalidate="true">

            <p v-if="errors.length">
                <b>Please correct the following error(s):</b>
                <ul>
                    <li v-for="error in errors" v-bind:key="error">{{ error }}</li>
                </ul>
            </p>

            <div class="mb-3">
                <label for="locations">Lieux</label>
                <select id="choiceLocationDelete" v-model="choiceLocationDelete" name="choiceLocationDelete0 "  class="form-select">
                    <option v-for="location in locations" v-bind:key="location" v-bind:value="location">
                        {{location}}
                    </option>
                </select>
            </div>

            <div class="mb-3">
                <input type="submit" value="Supprimer" class="btn btn-primary ">
            </div>
        </form>
    </div>
</template>

<script>
import { get, query, ref, orderByKey, remove } from 'firebase/database'
import { db } from '../../../config/db'

export default {
    data() {
        return {
            documents: [],
            errors: [],
            locations: [],
            choiceLocationDelete: null
        }
    },
    mounted:function(){
        this.readLocation()
    },
    methods:{
        checkFormDelete(){
            remove(ref(db, 'app/locations/'+this.choiceLocationDelete)).then(() => {

            })
        },
        readLocation(){
            let self=this
            get(query(ref(db, 'app/locations/'), orderByKey()))
            .then(function(snapshot) {
                snapshot.forEach(function(childSnapshot) {
                    self.locations.push(childSnapshot.key);
                });
            });
        }
    }
}
</script>

<style >
</style>
