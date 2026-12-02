<template>
    <div>
        <div class="editor" v-if="editor">
                <div class="menubar mymenubar">
                    <input type="file" ref="file" @change="processFile($event, src => editor.chain().focus().setImage(src).run())" style="display: none">
                    <div class="menubar__p  mymenubar__p" @click="$refs.file.click()">
                        <img src="../../../img/image.svg" />
                    </div>
                    <div class="menubar__p mymenubar__p " :class="{ 'is-active': editor.isActive('bold') }" @click="editor.chain().focus().toggleBold().run()">
                        <img src="../../../img/bold.svg" />
                    </div>
                    <div class="menubar__p  mymenubar__p" :class="{ 'is-active': editor.isActive('italic') }" @click="editor.chain().focus().toggleItalic().run()">
                        <img src="../../../img/italic.svg" />
                    </div>
                    <div class="menubar__p mymenubar__p " :class="{ 'is-active': editor.isActive('strike') }" @click="editor.chain().focus().toggleStrike().run()">
                        <img src="../../../img/strikethrough.svg" />
                    </div>
                    <div class="menubar__p  mymenubar__p" :class="{ 'is-active': editor.isActive('underline') }" @click="editor.chain().focus().toggleUnderline().run()">
                        <img src="../../../img/underline.svg" />
                    </div>
                    <div class="menubar__p  mymenubar__p" :class="{ 'is-active': editor.isActive('bulletList') }" @click="editor.chain().focus().toggleBulletList().run()">
                        <img src="../../../img/list.svg" />
                    </div>
                    <div class="menubar__p mymenubar__p " :class="{ 'is-active': editor.isActive('orderedList') }" @click="editor.chain().focus().toggleOrderedList().run()">
                        <img src="../../../img/list-numbers.svg" />
                    </div>
                    <div class="menubar__p  mymenubar__p" @click="editor.chain().focus().undo().run()">
                        <img src="../../../img/undo.svg" />
                    </div>
                    <div class="menubar__p  mymenubar__p" @click="editor.chain().focus().redo().run()">
                        <img src="../../../img/redo.svg" />
                    </div>
                </div>

              <!-- static link bar, like the tiptap v1 menu bubble without positioning CSS -->
              <div class="menububble" ref="bubble" :class="{ 'is-active': menuIsActive }">

                <form class="menububble__form" v-if="linkMenuIsActive" @submit.prevent="setLinkUrl(linkUrl)">
                <input class="menububble__input" type="text" v-model="linkUrl" placeholder="https://" ref="linkInput" @keydown.esc="hideLinkMenu"/>
                <div class="menububble__button" @click="setLinkUrl(null)" type="button">
                </div>
                </form>

                <template v-else>
                    <div class="menububble__button" @click="showLinkMenu(editor.getAttributes('link'))" :class="{ 'is-active': editor.isActive('link') }">
                        <span><img src="../../../img/link.svg" />{{ editor.isActive('link') ? 'Update Link' : 'Add Link'}}</span>
                    </div>
                </template>

            </div>
            <div class="alert alert-blue" role="alert">Pour ajouter un lien, écrivez le texte qui va comporter le lien, surlignez-le et remplissez le champs ci-dessus par le lien à insérer.</div>


        <editor-content class="editor__content" :editor="editor" />

        </div>
    </div>
</template>

<script>
    import { Editor, EditorContent } from '@tiptap/vue-3'
    import StarterKit from '@tiptap/starter-kit'
    import Image from '@tiptap/extension-image'

    // window.Image is shadowed by the tiptap extension import
    const HtmlImage = window.Image

    export default {
        components: {
            EditorContent,
        },
        props:["description"],
        data() {
            return {
                linkUrl: null,
                linkMenuIsActive: false,
                menuIsActive: false,
                editor: null,
                html: null,
            }
        },
        mounted:function() {
            this.editor = new Editor({
                extensions: [
                    // keep the tiptap v1 schema and HTML output
                    StarterKit.configure({
                        heading: { levels: [1, 2, 3] },
                        link: { autolink: false, HTMLAttributes: { target: null } },
                        trailingNode: false,
                    }),
                    Image.configure({ inline: true, allowBase64: true }),
                ],
                onUpdate: ({ editor }) => {
                    this.html = editor.getHTML()
                    this.$parent.description = this.html;
                },
                onSelectionUpdate: ({ editor }) => {
                    this.setMenuActive(!editor.state.selection.empty)
                },
                onBlur: ({ event }) => {
                    if (!event.relatedTarget || !this.$refs.bubble || !this.$refs.bubble.contains(event.relatedTarget)) this.setMenuActive(false)
                },
            })
            this.$nextTick(()=>{
                this.editor.commands.setContent(this.description, { emitUpdate: false })
            })
        },
        beforeUnmount() {
            this.editor.destroy()
        },
         methods: {
             setMenuActive(active) {
                if (this.menuIsActive && !active) this.hideLinkMenu()
                this.menuIsActive = active
             },
             processFile(event, command) {
            var files   = event.target.files[0];

            if (files) {
                if ( /\.(jpe?g|png|gif)$/i.test(files.name) && files.size < 1024 * 1024 ) {
                    var reader = new FileReader();
                    var promise = new Promise(function() {
                        reader.addEventListener("load", function(){
                            var test = new HtmlImage();
                            test.src = this.result;
                            var height = this.height;
                            var width = this.width;
                            if (height > 1080 || width > 1920) {
                                alert("La taille de l'image ne doit pas éxcéder 1920px x 1080px");
                            }
                            else{
                                const src = test.src
                                    command({ src })

                            }


                        }, true);
                        reader.readAsDataURL(files);
                    });
                    promise.then(function(event) {

                        command({ event })
                    })
                }
                else{
                     alert("Mauvais format ou la taille du fichier est supérieur à 1 MB")
                 }
            }

        },
            showLinkMenu(attrs) {
                this.linkUrl = attrs.href
                this.linkMenuIsActive = true
                this.$nextTick(() => {
                    this.$refs.linkInput.focus()
                })
            },
            hideLinkMenu() {
                this.linkUrl = null
                this.linkMenuIsActive = false
            },
            setLinkUrl(url) {
                const chain = this.editor.chain().focus().extendMarkRange('link')
                if (url) chain.setLink({ href: url }).run()
                else chain.unsetLink().run()
                this.hideLinkMenu()
            },
            setContent() {
                let self=this
                this.editor.commands.setContent(
                    self.description, { emitUpdate: false }
                  )
                this.editor.commands.focus()
            },
        },
    }
</script>

<style>
    .is-active {
        background-color: #e4e4e4;
    }

    .mymenubar {
        display: flex !important;
        height: 1.5em;
        margin-top: 1em;
        margin-bottom: 1em;
    }

    .mymenubar__p {
        height: 100%;
        padding: 0em 0.5em;
    }

        .mymenubar__p img {
            height: 100%;
        }

    .menububble {
        width: max-content;
    }

    .menububble__button img {
        height: 1em;
    }

    .editor__content {
        min-height: 100px;
        border: 1px solid #ced4da;
        border-radius: 0.25rem;
    }

    .ProseMirror {
        min-height: 100px;
        padding: 0.375rem 0.75rem;;
    }
    .ProseMirror:focus, .ProseMirror p:focus {
        outline:none;
    }
</style>
