<template>
   <div class="CRHandlerContainer">
    <div @click="returnToSelection" class="backIcon" style="cursor: pointer;"><img src="../../img/back-blue.svg" /> Retour </div>
    <div class="addDocumentContainer">
      <h2>Edition {{content.name}}</h2>
      <form class="column" action="#" @submit.prevent="submit">
        <div>
          <label for="title">Titre</label>
          <div>
            <input
              id="title"
              type="text"
              name="title"
              required
              autofocus
              v-model="form.title"
            />
          </div>
        </div>
        <div>
          <label for="subtitle">Sous-titre</label>
          <div>
            <input
              id="subtitle"
              type="text"
              name="subtitle"
              required
              v-model="form.subtitle"
            />
          </div>
        </div>
        <div>
          <label for="content">Contenu</label>
          <div>
            <textarea
              id="content"
              type="text"
              name="content"
              required
              autofocus
              v-model="form.content"
            />
          </div>
        </div>
        <div v-if="form.video">
          <label for="video">Url de la vidéo</label>
          <div>
            <input
              id="video"
              type="text"
              name="video"
              required
              v-model="form.video"
            />
          </div>
          <div class="urlInfos">
            <span class="bold">La vidéo doit provenir de youtube et avoir la forme suivante :</span><br>
            https://www.youtube.com/embed/xXxXxXX <br>
            Où les x représentent la suite après le v= sur un lien youtube
          </div>
        </div>
        <div v-if="subtype === 'whoarewe'">
          <label for="image">Photo de l'équipe</label>
          <div>
            <img class="imagePreview" :src="imagePreview || content.image || defaultImage" alt="Photo actuelle">
          </div>
          <div>
            <input id="image" type="file" name="image" accept="image/png, image/jpeg" @change="pickImage">
          </div>
          <div class="urlInfos">
            JPG ou PNG, 1 Mo maximum. Laisser vide pour garder la photo actuelle.
            <span v-if="form.video"><br>La photo ne s'affiche sur le site que si aucune vidéo n'est renseignée.</span>
          </div>
        </div>
        <div class="standartContainer column">
          <button type="submit" class="submit" :disabled="saving">{{ saving ? 'Enregistrement…' : 'Modifier' }}</button>
        </div>
      </form>
    </div>
  </div>
</template>

<script>
import { pushWithProps } from '../../router/index'
import { ref, update } from 'firebase/database'
import { uploadBytes, getDownloadURL, ref as storageChild } from 'firebase/storage'
import { db, storageRef } from '../../config/db'
import defaultImage from '../../img/site/whoarewe.jpg'

const MAX_IMAGE_SIZE = 1024 * 1024

export default {
  props:['content', 'type', 'subtype'],
  data() {
    return {
      form: {
        title: this.content.title,
        subtitle: this.content.subtitle,
        content: this.content.content,
        video: this.content.video ? this.content.video : null
      },
      imageFile: null,
      imagePreview: null,
      defaultImage,
      saving: false
    };
  },
  beforeUnmount() {
    if (this.imagePreview) URL.revokeObjectURL(this.imagePreview)
  },
  components: {
  },
  methods: {
    returnToSelection() {
      pushWithProps("BackofficeSite", { previousTab: 'handleContents' })
    },
    pickImage(event) {
      const file = event.target.files[0]
      if (this.imagePreview) URL.revokeObjectURL(this.imagePreview)
      this.imageFile = null
      this.imagePreview = null
      if (!file) return
      if (!['image/jpeg', 'image/png'].includes(file.type) || file.size > MAX_IMAGE_SIZE) {
        alert("La photo doit être au format JPG ou PNG et faire 1 Mo maximum.")
        event.target.value = ''
        return
      }
      this.imageFile = file
      this.imagePreview = URL.createObjectURL(file)
    },
    async uploadImage() {
      const ext = this.imageFile.type === 'image/png' ? 'png' : 'jpg'
      const imageRef = storageChild(storageRef, 'site/home/whoarewe-' + Date.now() + '.' + ext)
      await uploadBytes(imageRef, this.imageFile, { contentType: this.imageFile.type })
      return getDownloadURL(imageRef)
    },
    async submit(){
      this.saving = true
      try {
        const changes = {
          title: this.form.title,
          subtitle: this.form.subtitle,
          content: this.form.content,
          video: this.form.video
        }
        if (this.imageFile) changes.image = await this.uploadImage()
        await update(ref(db, 'site/contents/' + this.type + '/' + this.subtype), changes)
        pushWithProps("BackofficeSite", { previousTab: 'handleContents' })
      } catch (e) {
        console.error(e)
        alert("L'enregistrement a échoué, rien n'a été modifié. Réessayez plus tard.")
      } finally {
        this.saving = false
      }
    }
  },
  computed: {
  }
};
</script>

<style>
.imagePreview {
  max-width: 300px;
  margin: 10px 0;
}
.urlInfos {
  text-align: center;
  font-size:12px;
  margin-top: 10px;
  color: #b60000;
}
</style>