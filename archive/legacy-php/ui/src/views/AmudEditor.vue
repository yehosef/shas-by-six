<template>
  <h1>Amud view id:{{ tractate }} :: {{ daf }} </h1>
  <template v-for="data in [range_info]">
    <input class="" v-model="data.title"> <br>
    <textarea style="clear: both" v-model="data.desc"></textarea>
  </template>
  <br>
  <a class="pointer" @click="saveSectionInfo">save</a> |
  <a :href="'/tractate/'+tractate">up</a> |
  <a v-if="prev" :href="'/amud/'+prev">prev</a> |
  <a v-if="next" :href="'/amud/'+next">next</a> |
  <a :href="'/amud/'+page_id">view</a>

  <div style="margin:auto;width:600px;text-align: right; direction: rtl">
    <br style="clear: both"/>

    <div v-for="(line,i) in text.gemara" class="line" :class="section_info(i)[0]['class']">
      <!-- todo - -->
      <div v-if="i==0&&0" class="pointer" @click="prevLine"> [prev amud]</div>
      <template v-for="info in section_info(i)">
        <div style="margin: auto; text-align: center">
          <span v-if="i==0 && info['number']==1" style="cursor: pointer" @click="move_down(i)">move down</span>
          <span v-if="can_move_up(i)" style="cursor: pointer" @click="move_up(i)">move up</span>
        </div>

        <div style="width: 100%" v-if="info.title" class="">
          <input class="right" v-model="info.title">
          <span class="left ">Section {{ info.number }}</span>
          <br>
          <textarea style="clear: both" v-model="info.desc"></textarea>
        </div>
        <div class="gemara" v-html="line"/>
        <div style="margin: auto; text-align: center">
          <span v-if="can_move_down(i)" class="pointer " @click="move_down(i)">move down</span>
          <span v-if="i==text.gemara.length-1 && info['number']==6 " style="cursor: pointer" @click="move_up(i)">move up</span>
        </div>
      </template>
      <div v-if="i==text.gemara.length-1&&0" @click="nextLine" class="pointer"> [next amud]</div>
    </div>
  </div>
  <a v-if="prev" :href="'/amud/'+prev">prev</a> | <a v-if="next" :href="'/amud/'+next">next</a>


</template>

<script>
const ab_regex = /[aAbB]/;
import axios from 'axios';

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
  name: "AmudEditor",
  data() {
    return {
      text: {
        gemara: [],

      },
      next: null,
      prev: null,
      mode: null,
      active_section: null,
      position: null,

      range_info: {},

    }
  },
  methods: {
    saveSectionInfo() {
      let url = 'http://127.0.0.1:8000/sections/' + this.page_id;
      let data = this.$data.range_info
      console.log(url,JSON.stringify(data))
      axios.post(url,JSON.stringify(data))

      alert('saving stuff dude - we good!')

    },
    getAmudInfo() {
      let amudInfo = {}
      const num_chunks = this.$data.text.gemara.length
      // fill with empty objects
      for (let i = 0; i < num_chunks; i++) {
        amudInfo[i] = {}
      }
      let offset = 0
      if (!('current_amud' in this.$data.range_info)) return amudInfo;

      /**
       * RULES FOR moving
       *
       */


      let min_start = 100
      let max_end = 0
      for (const j of [1, 2, 3, 4, 5, 6]) {
        const info = this.$data.range_info[j]
        let start_id = parseInt(info.start),
            end_id = parseInt(info.end)

        min_start = Math.min(start_id, min_start)
        max_end = Math.max(end_id, max_end)

        for (let l = start_id; l <= end_id; l++) {
          let data = {class: ''}
          if (l === start_id) {
            data = {
              title: info.title,
              desc: info.desc,
              class: 'section_start'
            }
          }
          data['class'] += ' section_' + j
          data['number'] = j


          amudInfo[l] = {...data, ...amudInfo[l]}
        }

      }
      let _current_section = 0
      for (let k = 0; k < num_chunks; k++) {

        if (k < min_start) amudInfo[k]['number'] = 0
        if (k > max_end) amudInfo[k]['number'] = 7
        if (_current_section !== amudInfo[k]['number']) {
          if (k) amudInfo[k - 1]['last'] = true
          amudInfo[k]['first'] = true
          _current_section = amudInfo[k]['number']
        }
      }

      amudInfo[num_chunks - 1]['last'] = true
      amudInfo[0]['first'] = true

      return amudInfo

    },

    section_info(section_num) {
      let amudInfo = (this.amud_info)[section_num] || {};
      return [amudInfo]
    },
    placeholder(text) {
      alert('placeholder: ' + text)
    },

    can_move_up(i) {

      if (i === 0) return false //todo - handle other pages..
      let info = this.amud_info[i]
      let prev_info = this.amud_info[i - 1]

      if (info['number'] == 0) return false
      if (prev_info.first && prev_info['number'] > 0) return false
      if (info.first && info['number'] > 6) return true
      if (!info.first) return false
      return true
    },
    move_up(i) {
      // deal with previous pages...
      let info = this.amud_info[i]
      let current_section = info['number']
      let prev_info = this.amud_info[i - 1]
      let prev_section = prev_info['number']

      // "hack" to handle moving up the last section - no other section
      // should be able to have current_section===next_section
      if (current_section === prev_section) {
        this.$data.range_info[current_section].end = i - 1

      } else {
        // the regular case
        if (current_section < 7) {
          this.$data.range_info[current_section].start = i - 1
        }

        if (prev_section > 0) {
          this.$data.range_info[prev_section].end = i - 2
        }
      }

    },
    can_move_down(i) {
      if (i === this.$data.text.gemara.length - 1) return false //todo - handle other pages..
      let info = this.amud_info[i]
      let next_info = this.amud_info[i + 1]

      if ('last' in next_info && next_info['number'] < 7) return false
      if ('last' in info) return true

      return false

    },
    move_down(i) {
      let info = this.amud_info[i]
      let current_section = info['number']
      let next_info = this.amud_info[i + 1]
      let next_section = next_info['number']

      // "hack" to handle moving down the first section - no other section
      // should be able to have current_section===next_section
      if (current_section === next_section) {
        this.$data.range_info[current_section].start = i + 1
      } else {

        if (current_section > 0) {
          this.$data.range_info[current_section].end = i + 1
        }

        if (next_section < 7) {
          this.$data.range_info[next_section].start = i + 2
        }
      }

    },

    nextLine() {
      this.placeholder('next line')
    },
    prevLine() {
      this.placeholder('prev line')
    },
    // integrity test
    validate_inf(info) {
      return true
    }
  },
  computed: {

    amud_info() {
      return this.getAmudInfo();
    },
    tractate() {
      let pieces = this.$route.params.id.split('-')
      return pieces[0]
    },
    page_id() {
      return this.$route.params.id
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
    axios.get('http://127.0.0.1:8000/amud/' + path)
        .then(response => {
          let text = response.data
          this.$data.text.gemara = text.gemara
          this.$data.prev = text.prev
          this.$data.next = text.next
        });

    axios.get('http://127.0.0.1:8000/sections/' + path)
        .then(response => {
          let data = response.data
          this.$data.range_info = data
        })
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
  /*margin-bottom: 20px;*/
  clear: both;
  padding-top: 35px;
  padding-left: 10px;
  padding-right: 10px;
}

.line:hover {
  /*background-color: #f3f3f3;*/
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

.section_start {
  margin-top: 20px;
  padding-top: 0px;
}

.ml {
  margin-left: -30px;
}

.mr {
  margin-right: -30px;
}
</style>