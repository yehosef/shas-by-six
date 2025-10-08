<template>
  <h1>Amud view id:{{ tractate }} :: {{ daf }} </h1>
  <a :href="'/tractate/'+tractate">up</a> |
  <a v-if="prev" :href="'/amud/'+prev">prev</a> |
  <a v-if="next" :href="'/amud/'+next">next</a> |
  <a :href="'/amud-edit/'+page_id">edit</a>


  <div style="margin:auto;width:600px;text-align: right; direction: rtl">
    <div class="left ml">{{ L }}</div>
    <div class="right mr" >{{ R }}</div>
    <br style="clear: both"/>

    <div v-for="(line,i) in text.gemara" class="line" :class="section_info(i)['class']">
      <!-- todo - -->
      <template v-for="info in section_info(i)">
        <hr v-if="i>0 && info.title"/>
        <div style="width: 100%" v-if="info.title">
          <span class="right">{{ info.title }}</span>
          <span class="left">Section {{ info.number }}</span>
          <div style="clear: both">{{ info.desc }}</div>
        </div>

        <div class="edit-button" @click="placeholder('edit')">✏️</div>

        <div v-if="count(L, i)" class="left pointer ml" :class="L+'-color'" @click="toggle(L,i)">{{ count(L, i) }}</div>
        <div v-if="count(R, i)" class="right pointer mr" :class="R+'-color'" @click="toggle(R,i)">{{ count(R, i) }}</div>

        <span class="gemara" :class="info.class" v-html="line"/>

        <div v-if="text[L][i] && i in expanded[L]" @click="toggle(L,i)"  class="right commentary" :class="L+'-color'">
          <div style="" v-for="lcomm in text[L][i]" v-html="hl_quote(lcomm)"></div>
        </div>
        <div v-if="text[R][i] && i in expanded[R]" @click="toggle(R,i)"  class=" right commentary" :class="R+'-color'">
          <div style="" v-for="rcomm in text[R][i]" v-html="hl_quote(rcomm)"/>
        </div>
      </template>
    </div>
  </div>
  <a v-if="prev" :href="'/amud/'+prev">prev</a> | <a v-if="next" :href="'/amud/'+next">next</a>


</template>

<script>
const ab_regex = /[aAbB]/;
import axios from 'axios';

/**
 * todo - decide on range/info request/response
 * how to render ranges:
 *  ranges will be a number 1-6 that will be assigned to each block
 *  each block will be able to ask what range (ie, color) should I render
 *
 *  steps:
 *    Render existing sections
 *      preload data with into needed to render section
 *      build lookup table for sections to colors
 *      include title of section
 *      ?include ability to collapse
 *
 *    Retreive from DB
 *
 *    Edit
 *
 *
 *  rethinking the data structure
 *    instead of sections with ranges
 *    we have fixed requirements
 *    have amud table with the title,desc, and section
 *    amud_id
 *    tractate_id
 *    amud_number
 *    num_text_chunks
 *    title
 *    desc
 *    s1_title
 *    s1_desc
 *    s1_start
 *    s1_end
 *    s2_title
 *    s2_desc
 *    s3_start
 *    s3_end
 *
 *
 *
 *    there should be an integrity tests to ensure that all the ranges are correct/not overlapping
 *
 *
 *
 */


let regExp = /^([^-]*)-(.*)/;

let section_color = {
  1: 'lightpink',
  2: 'lightgreen',
  3: 'lightblue',
  4: 'lightyellow',
  5: 'pink',
  6: 'purple',
}
let amud_info = {}

export default {
  name: "Amud",
  data() {
    return {
      text: {
        gemara: [],
        rashi: [],
        tosafot: [],
      },
      next: null,
      prev: null,
      expanded: {
        rashi: {},
        tosafot: {}
      },
      // gemara_info: {},
      range_info: {}
    }
  },
  methods: {
    section_info(text_index) {
      const allAmudInfo = this.amud_info

      let amudInfo = allAmudInfo[text_index] || {};
      return [amudInfo]
    },
    placeholder(text) {
      alert('placeholder: ' + text)
    },
    count(type, index) {
      return (type === 'rashi') ? this.count_rashi(index) : this.count_tos(index)
    },
    count_rashi(index) {
      // debugger
      if (!this.$data.text.rashi[index]) return '';
      return Object.keys(this.$data.text.rashi[index]).length;
    },
    count_tos(index) {
      // debugger
      if (!this.$data.text.tosafot[index]) return '';
      return Object.keys(this.$data.text.tosafot[index]).length;
    },
    toggle(type, index) {
      if (index in this.$data.expanded[type]) {
        delete this.$data.expanded[type][index]
      } else {
        this.$data.expanded[type][index] = 1
      }
    },
    hl_quote(text) {
      text = text.replaceAll("–", "-");

      let m = text.match(regExp) || {}

      // console.log(text)
      if (1 in m && 2 in m) {
        return '<b>' + m[1].trim() + '</b> - ' + m[2].trim()
      } else {
        return text
      }
    },
    // integrity test
    validate_inf(info) {
      return true
    }
  },
  computed: {
    amud_info() {

      // console.log('amud info')
      // debugger
      let amudInfo = {}
      const num_chunks = this.$data.text.gemara.length
      // fill with empty objects
      for (let i = 0; i < num_chunks; i++) {
        amudInfo[i] = {
          // this object intentionally blank
        }
      }
      let offset = 0
      // debugger
      if (!('current_amud' in this.$data.range_info)) return amudInfo;

      for (const j of [1, 2, 3, 4, 5, 6]) {
        const info = this.$data.range_info[j]
        let start_id = parseInt(info.start),
            end_id = parseInt(info.end)

        for (let l = start_id; l <= end_id; l++) {
          let data = {}
          if (l === start_id) {
            data = {
              number: j,
              title: info.title,
              desc: info.desc
            }
          }
          data['class'] = 'section_' + j

          amudInfo[l] = data
        }

      }
      return amudInfo

    },
    page_id() {
      return this.$route.params.id
    },
    tractate() {
      let pieces = this.$route.params.id.split('-')
      return pieces[0]
    },
    daf() {
      let pieces = this.$route.params.id.split('-')
      return pieces[1]
    },

    side() {
      return this.daf.match(ab_regex)[0]
    },

    /**
     * Right commentary - Rashi or Tosafot
     * @returns {string}
     * @constructor
     */
    R() {
      return (this.side === 'a') ? 'rashi' : 'tosafot'
    },

    /**
     * Left commentary - Rashi or Tosafot
     * @returns {string}
     * @constructor
     */
    L() {
      return (this.side === 'b') ? 'rashi' : 'tosafot'
    }


  },
  created() {
    let path = this.$route.params.id;
    // console.log(JSON.stringify(this.$data.range_info))
    axios.get('http://127.0.0.1:8000/amud/' + path)
        .then(response => {
          let text = response.data
          this.$data.text.gemara = text.gemara
          this.$data.prev = text.prev
          this.$data.next = text.next
          // console.log(text)
        });
    axios.get('http://127.0.0.1:8000/commentary/' + path)
        .then(response => {
          let text = response.data
          this.$data.text.rashi = text.rashi
          this.$data.text.tosafot = text.tosafot
          // console.log(text)
        });
    axios.get('http://127.0.0.1:8000/sections/' + path)
    .then(response => {
      let data = response.data
      this.$data.range_info =  data
      // console.log('section')
      // console.log(response)
    })
    // console.log(this.$route.params.id)
  }
}
</script>

<style scoped>

@font-face {
  font-family: 'Vilna';
  src: url(https://static.themercava.com/build/vilna.420769a2656d2e01154abac32144e646.eot); /* IE9 Compat Modes */
  src: url(https://static.themercava.com/build/vilna.420769a2656d2e01154abac32144e646.eot?#iefix) format('embedded-opentype'),
  url(https://static.themercava.com/build/vilna.7b123d6233b28cd0a09eda1a3e576bcc.ttf) format('truetype'),
  url(https://static.themercava.com/build/vilna.b15116f4b66445ce4e369f7f2c3d6b18.svg#svgFontName) format('svg'); /* Legacy iOS */
}

@font-face {
  font-family: 'Rashi';
  src: url(https://static.themercava.com/build/rashi.7aca636ebac9e459d0f480c4b1440540.eot); /* IE9 Compat Modes */
  src: url(https://static.themercava.com/build/rashi.7aca636ebac9e459d0f480c4b1440540.eot?#iefix) format('embedded-opentype'),
  url(https://static.themercava.com/build/rashi.dd0f51175e5f1da108752dc6538560a9.ttf) format('truetype'),
  url(https://static.themercava.com/build/rashi.7ce3707d1de38f518266f099ee33f052.svg#svgFontName) format('svg'); /* Legacy iOS */
}

.line {
  margin-bottom: 20px;
  clear: both;
  padding-top: 35px;
}

.line:hover {
  background-color: #f3f3f3;
}

.commentary {
  font-family: Rashi, Arial, serif;
  clear: both;
  margin-left: 30px;
  width: 500px;
  font-size: 14px;
  margin-bottom: 10px
}

.commentary div {
  padding-bottom: 15px;
}

.commentary div:last-child {
  padding-bottom: 0px;

}

.gemara {
  font-family: Vilna, Arial, serif;
  font-size: 18px;
}

.tosafot-color {
  background-color: #cddff8;
  padding: 5px;
  border-radius: 5px

}

.rashi-color {
  background-color: rgba(246, 220, 220, 0.99);
  padding: 5px;
  border-radius: 5px
}

.edit-button {
  margin: auto;
  width: 100%;
  text-align: center;
  cursor: pointer;
  visibility: hidden
}

.line:hover .edit-button {
  visibility: visible;
}

.left {
  float: left;
}

.right {
  float: right;
}

.pointer {

  cursor: pointer;
}

.section_1 {
  background-color: rgba(240, 128, 128, 0.44);
}

.section_2 {
  background-color: rgba(135, 206, 250, 0.52);
}

.section_3 {
  background-color: rgba(250, 250, 210, 0.83);
}

.section_4 {
  background-color: rgba(144, 238, 144, 0.53);
}

.section_5 {
  background-color: rgba(201, 176, 222, 0.55);
}

.section_6 {
  background-color: rgba(74, 241, 192, 0.58);
}

.ml {
  margin-left: -30px;
}

.mr {
  margin-right: -30px;
}
</style>