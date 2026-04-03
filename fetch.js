const axios = require('axios');
axios.get('http://127.0.0.1:8000/api/v1/player/').then(async res => {
  for (let p of res.data) {
    if (p.playerId) {
      try {
        let info = await axios.get(`http://127.0.0.1:8000/api/v1/player/${p.playerId}/aoe2info`);
        if (info.data && info.data.aoe2Info && info.data.aoe2Info.avgElo > 0) {
          let aoe2 = info.data.aoe2Info;
          console.log("KEYS:", Object.keys(aoe2));
          if (aoe2.ratings) console.log("FIRST RATING:", aoe2.ratings[0]);
          console.log(JSON.stringify(aoe2, (key, val) => {
            if (Array.isArray(val) && val.length > 2) return `[Array of ${val.length}]`;
            return val;
          }, 2));
          return;
        }
      } catch(e) {}
    }
  }
});
