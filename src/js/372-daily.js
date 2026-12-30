let DAILY = null;
const DAILY_KITS = {'': {}, w: {winter: 1}, i: {winter: 2}, d: {dirt: 1}, g: {dirt: 3}, s: {exhaust: 1, ecu: 1, tyres: 1, suspension: 1}};
function dailyEvent() {
  const D = DAILY;
  return {id: 'daily', daily: D.day, ghostRun: true, map: D.map, laps: D.laps, prize: 0, rain: D.wx === 'dry' ? 0 : 1, snow: D.wx === 'snow', tod: D.tod, ghost: D.ghost, name: 'Daily challenge', series: {name: 'Daily challenge', solo: true}};
}
const dailyBriefing = () => '', dailyFinish = () => {}, dailyOpen = () => {};
