<template>
    <div class="formDeleteWalk">
        <h1>Suppression d'une balade</h1>
        <form id="DeleteWalk" @submit="checkFormDelete" novalidate="true">

            <p v-if="errors.length">
                <b>Please correct the following error(s):</b>
                <ul>
                    <li v-for="error in errors" v-bind:key="error">{{ error }}</li>
                </ul>
            </p>

            <div class="mb-3">
                <label for="walks">S�lectionner la balade � supprimer</label>
                <select multiple id="choiceWalkDelete" v-model="choiceWalkDelete" name="choiceWalkDelete" class="form-select">
                    <option v-for="walk in walks" v-bind:key="walk" v-bind:value="walk">
                        {{walk}}
                    </option>
                </select>
            </div>

            <div class="mb-3">
                <input type="submit" value="Supprimer" class="btn btn-primary">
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
            walks: [],
            choiceWalkDelete: null
        }
    },
    mounted:function(){
        this.readWalks()
    },
    methods:{
        checkFormDelete(){
            remove(ref(db, 'app/walks/'+this.choiceWalkDelete)).then(() => {
            
            })
        },
        readWalks(){
            let self=this
            get(query(ref(db, 'app/walks/'), orderByKey()))
            .then(function(snapshot) {
                snapshot.forEach(function(childSnapshot) {
                    self.walks.push(childSnapshot.key);
                });
            });
      
        }
    }
}
</script>

<style >
</style>
