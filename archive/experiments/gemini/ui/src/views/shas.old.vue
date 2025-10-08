<template>

  <div class="shas_container">
    <div class="seder" v-for="(tractates, seder) in shas">
      <h1>{{ seder }}</h1>
      <div>
<!--        todo - add working button-->
        <div class="button" v-for="t in tractates">
          <a v-bind:href="'/tractate/'+t.tractate">{{t.tractate}}</a>
        </div>

      </div>
    </div>
  </div>
  <hr style="clear: both">


  <div id="tractate_container">
    <pre>Shas View</pre>
    <h1>
      <span class="page_title">Talmud Bavli</span>
    </h1>
    <div id="sedarim">
      <div class="seder">
        <h3>
          <span class="seder_title">Seder Zeraim</span>
        </h3>

        <div class="tract_row">
          <div class="tract_block">
            <a href="Berakhot.2a.6"><span>Berakhot</span></a>
          </div>

        </div>
      </div>
      <div class="seder">
        <h3>
          <span class="seder_title">Seder Moed</span>
        </h3>

        <div class="tract_row">
          <div class="tract_block">
            <a href="Shabbat.20a"><span>Shabbat</span></a>
          </div>
          <div class="tract_block">
            <a href="Eruvin.2a.1"><span>Eruvin</span></a>
          </div>
          <div class="tract_block">
            <a href="Pesachim.18a.6"><span>Pesachim</span></a>
          </div>
        </div>
        <div class="tract_row">
          <div class="tract_block">
            <a href="Moed_Katan.2a"><span>Moed Katan</span></a>
          </div>
          <div class="tract_block">
            <a href="Chagigah.2a"><span>Chagigah</span></a>
          </div>
          <div class="tract_block">
          </div>
        </div>

      </div>
    </div>
  </div>

</template>
<script>

let data = {
  "Zeraim": [
    {
      "id": "37",
      "tractate": "Berakhot",
      "completed": "1"
    }
  ],
  "Moed": [
    {
      "id": "17",
      "tractate": "Shabbat",
      "completed": "1"
    },
    {
      "id": "12",
      "tractate": "Eruvin",
      "completed": "1"
    },
    {
      "id": "15",
      "tractate": "Pesachim",
      "completed": "1"
    },
    {
      "id": "16",
      "tractate": "Rosh Hashanah",
      "completed": "1"
    },
    {
      "id": "20",
      "tractate": "Yoma",
      "completed": "1"
    },
    {
      "id": "18",
      "tractate": "Sukkah",
      "completed": "1"
    },
    {
      "id": "10",
      "tractate": "Beitzah",
      "completed": "1"
    },
    {
      "id": "19",
      "tractate": "Taanit",
      "completed": "1"
    },
    {
      "id": "13",
      "tractate": "Megillah",
      "completed": "1"
    },
    {
      "id": "14",
      "tractate": "Moed Katan",
      "completed": "1"
    },
    {
      "id": "11",
      "tractate": "Chagigah",
      "completed": "1"
    }
  ],
  "Nashim": [
    {
      "id": "27",
      "tractate": "Yevamot",
      "completed": "1"
    },
    {
      "id": "22",
      "tractate": "Ketubot",
      "completed": "1"
    },
    {
      "id": "25",
      "tractate": "Nedarim",
      "completed": "1"
    },
    {
      "id": "24",
      "tractate": "Nazir",
      "completed": "1"
    },
    {
      "id": "26",
      "tractate": "Sotah",
      "completed": "1"
    },
    {
      "id": "21",
      "tractate": "Gittin",
      "completed": "1"
    },
    {
      "id": "23",
      "tractate": "Kiddushin",
      "completed": "1"
    }
  ],
  "Nezikin": [
    {
      "id": "29",
      "tractate": "Bava Batra",
      "completed": "1"
    },
    {
      "id": "30",
      "tractate": "Bava Kamma",
      "completed": "1"
    },
    {
      "id": "31",
      "tractate": "Bava Metzia",
      "completed": "1"
    },
    {
      "id": "34",
      "tractate": "Sanhedrin",
      "completed": "1"
    },
    {
      "id": "33",
      "tractate": "Makkot",
      "completed": "1"
    },
    {
      "id": "35",
      "tractate": "Shevuot",
      "completed": "1"
    },
    {
      "id": "28",
      "tractate": "Avodah Zarah",
      "completed": "1"
    },
    {
      "id": "32",
      "tractate": "Horayot",
      "completed": "1"
    }
  ],
  "Kadoshim": [
    {
      "id": "9",
      "tractate": "Zevachim",
      "completed": "1"
    },
    {
      "id": "6",
      "tractate": "Menachot",
      "completed": "1"
    },
    {
      "id": "3",
      "tractate": "Chullin",
      "completed": "1"
    },
    {
      "id": "2",
      "tractate": "Bekhorot",
      "completed": "1"
    },
    {
      "id": "1",
      "tractate": "Arakhin",
      "completed": "1"
    },
    {
      "id": "8",
      "tractate": "Temurah",
      "completed": "1"
    },
    {
      "id": "4",
      "tractate": "Keritot",
      "completed": "1"
    },
    {
      "id": "5",
      "tractate": "Meilah",
      "completed": "1"
    },
    {
      "id": "7",
      "tractate": "Tamid",
      "completed": "1"
    }
  ],
  "Tahorot": [
    {
      "id": "36",
      "tractate": "Niddah",
      "completed": "1"
    }
  ]
}

export default {
  name: "Shas",
  data() {
    return {
      shas: data
    }
  }
}


</script>
<style scoped>

.shas_container {
  margin: auto;
  width: 600px;
}
.seder {
  clear: both;
}
.button {
  border: black solid 1px;
  margin: 5px;
  width: 150px;
padding:10px;
  float:left;
}


* {
  font: 14px "HebrewInEnglish Serif Font", adobe-garamond-pro, "Crimson Text", Georgia, "Times New Roman", serif;
}

#tractate_container {
  /*block-size: 4156px;*/
  /*height: 4156px;*/
  inline-size: 660px;
  /*margin-inline-end: 570px;*/
  /*margin-inline-start: 570px;*/
  margin: auto;
  max-inline-size: 660px;
  max-width: 660px;
  min-block-size: 520px;
  min-height: 520px;
  perspective-origin: 330px 2078px;

  transform-origin: 330px 2078px;
  width: 660px;
}

.page_title {
  letter-spacing: 1px;
  perspective-origin: 0 0;
  text-align: center;
  text-size-adjust: 100%;
  transform-origin: 0 0;
  font: 100 30px "HebrewInEnglish Serif Font", adobe-garamond-pro, "Crimson Text", Georgia, "Times New Roman", serif;
}

.seder_title {
  border-block-end-color: rgb(102, 102, 102);
  border-block-start-color: rgb(102, 102, 102);
  border-inline-end-color: rgb(102, 102, 102);
  border-inline-start-color: rgb(102, 102, 102);
  caret-color: rgb(102, 102, 102);
  color: rgb(102, 102, 102);
  column-rule-color: rgb(102, 102, 102);
  perspective-origin: 0 0;
  text-align: center;
  text-decoration: none solid rgb(102, 102, 102);
  text-size-adjust: 100%;
  text-transform: uppercase;
  transform-origin: 0 0;
  border: 0 none rgb(102, 102, 102);
  font: 300 15px roboto, "helvetica neue", helvetica, sans-serif;
  outline: rgb(102, 102, 102) none 0;
}

.tract_row {
  block-size: 64px;
  display: flex;
  height: 64px;
  inline-size: 660px;
  justify-content: space-between;
  perspective-origin: 330px 32px;
  text-size-adjust: 100%;
  transform-origin: 330px 32px;
  width: 660px;
}

.tract_block {
  block-size: 58px;
  border-block-end-color: rgba(0, 0, 0, 0);
  border-block-end-style: solid;
  border-block-end-width: 3px;
  border-block-start-color: rgba(0, 0, 0, 0);
  border-block-start-style: solid;
  border-block-start-width: 3px;
  border-inline-end-color: rgba(0, 0, 0, 0);
  border-inline-end-style: solid;
  border-inline-end-width: 3px;
  border-inline-start-color: rgba(0, 0, 0, 0);
  border-inline-start-style: solid;
  border-inline-start-width: 3px;
  display: flex;
  height: 58px;
  inline-size: 214px;
  margin-block-end: -5px;
  margin-block-start: -5px;
  margin-inline-end: -5px;
  margin-inline-start: -5px;
  min-block-size: auto;
  min-height: auto;
  min-inline-size: auto;
  min-width: auto;
  padding-block-end: 5px;
  padding-block-start: 5px;
  padding-inline-end: 5px;
  padding-inline-start: 5px;
  perspective-origin: 115px 37px;
  text-size-adjust: 100%;
  transform-origin: 115px 37px;
  width: 214px;
  border: 3px solid rgba(0, 0, 0, 0);
  flex: 1 1 0;
  flex-flow: column nowrap;
  margin: -5px;
  overflow: hidden;
  padding: 5px;
}

.tract_block a {
  align-items: center;
  block-size: 58px;
  border-block-end-color: rgb(0, 0, 0);
  border-block-start-color: rgba(0, 0, 0, 0);
  border-block-start-style: solid;
  border-block-start-width: 4px;
  border-inline-end-color: rgb(0, 0, 0);
  border-inline-start-color: rgb(0, 0, 0);
  box-shadow: rgba(0, 0, 0, 0.2) 0 1px 3px 0;
  box-sizing: border-box;
  caret-color: rgb(0, 0, 0);
  color: rgb(0, 0, 0);
  column-rule-color: rgb(0, 0, 0);
  display: block;
  height: 58px;
  inline-size: 214px;
  justify-content: center;
  min-block-size: 56px;
  min-height: 56px;
  min-inline-size: auto;
  min-width: auto;
  padding-block-end: 19px;
  padding-block-start: 13px;
  padding-inline-end: 8px;
  padding-inline-start: 8px;
  perspective-origin: 107px 29px;
  text-align: center;
  text-decoration: none solid rgb(0, 0, 0);
  text-size-adjust: 100%;
  transform-origin: 107px 29px;
  unicode-bidi: plaintext;
  vertical-align: middle;
  width: 214px;
  background: rgb(255, 255, 255) none repeat scroll 0 0 / auto padding-box border-box;
  border-top: 4px solid rgba(0, 0, 0, 0);
  border-right: 0 none rgb(0, 0, 0);
  border-bottom: 0 none rgb(0, 0, 0);
  border-left: 0 none rgb(0, 0, 0);
  flex: 1 1 0;
  flex-flow: column nowrap;
  font: 18px / 23px "HebrewInEnglish Serif Font", adobe-garamond-pro, "Crimson Text", Georgia, "Times New Roman", serif;
  outline: rgb(0, 0, 0) none 0;
  padding: 13px 8px 19px;
}

.tract_block span {
  cursor: pointer;
  perspective-origin: 0 0;
  text-align: center;
  text-size-adjust: 100%;
  transform-origin: 0 0;
  font: 18px / 23px "HebrewInEnglish Serif Font", adobe-garamond-pro, "Crimson Text", Georgia, "Times New Roman", serif;
}
</style>