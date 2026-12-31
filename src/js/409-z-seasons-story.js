/* ---------- The seasons in the story: Bill calls ahead (092 has the seasons themselves) ---------- */
// Two calls, each once. A save from before there were seasons is told what time of year it has woken up in. And in the last
// days of the first fall you play, days before any snow, Bill says to get winter tires (every fall and winter after that, the
// forecast on the computer says so by itself: seaTireTip)
S3_SCENES.billCall = bfCall('Uncle Bill', '#b8322a');
S3_BEATS.push({id: 'seasonsNew', title: 'The time of year', due: () => CAREER.wx0 > 1,
  get steps() {
    const {i, d} = seasonOf(CAREER.day), left = SEASON_DAYS - d;
    const now = ["Sprummer. Everything's coming up green and it rains every time I wash the truck.", "Sumfall. Hot, dry, and light until all hours. Watch for a storm in the afternoon.",
      "Fallinter. The leaves are turning, and it rains. Wintring's right behind it.", "Wintring. The snow is late this year. It'll come. Give it a few days."][i];
    return [s3Line('billCall', 'Bill', 'You looked out the window lately, kid?'), s3Line('billCall', 'You', 'Why? What did I miss?'), s3Line('billCall', 'Bill', now),
      s3Card('billCall', `The county has seasons now, ${SEASON_DAYS} days each. It is ${s3Date(CAREER.day)}, and ${SEASONS[i]} has ${left === 1 ? 'one day' : left + ' days'} to go. The month in the date is the season: ${SEASONS.map((n, k) => `0${k + 1} ${n}`).join(', ')}. The forecast is on your computer.`)];
  }});
S3_BEATS.push({id: 'winterTires', title: 'Before the snow', due: () => { const {i, d} = seasonOf(CAREER.day); return (i === 2 && d >= 10 || i === 3) && seaBareCars().length > 0; },
  get steps() {
    const n = seaNextSnow(9), p = PART_TIERS.winter.tiers;
    return [s3Line('billCall', 'Bill', 'You got winter tires for that thing?'), s3Line('billCall', 'You', "It has tires. They're round."),
      s3Line('billCall', 'Bill', "Snow's coming. They plow the big roads first, then the towns. Nobody gets to the back roads for a day or two. On what you've got, you'll be going to work sideways."),
      s3Line('billCall', 'You', 'I like sideways.'), s3Line('billCall', 'Bill', "You like it when you picked it. Get the tires. And take them off come Sprummer, they're no good in the heat."),
      s3Card('billCall', `${n ? `The first snow is expected on ${s3Date(n)}. ` : ''}Winter tires are ${fmt$(p[1].price)} and studded ones ${fmt$(p[2].price)}, at Bill's Garage or CrankCase Parts. Ordinary tires will still get you home, slowly.`)];
  }});
