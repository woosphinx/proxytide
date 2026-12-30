
// 部署完成后在网址后面加上这个，获取自建节点和机场聚合节点，/?token=auto或/auto或

let mytoken = '';
let guestToken = ''; //可以随便取，或者uuid生成，https://1024tools.com/uuid
let BotToken = ''; //可以为空，或者@BotFather中输入/start，/newbot，并关注机器人
let ChatID = ''; //可以为空，或者@userinfobot中获取，/start
let TG = 0; //默认关闭推送；仅显式 TG=1 且配置 BotToken/ChatID 时发送脱敏事件
let TG_IP_LOOKUP = false; //默认不向第三方 IP 查询服务发送访问者 IP
let FileName = 'ProxyTide';
let SUBUpdateTime = 6; //自定义订阅更新时间，单位小时
let total = 99;//TB
let timestamp = 4102329600000;//2099-12-31

let subConverter = ""; //外部订阅转换后端：默认留空，仅当显式配置 SUBAPI 且 SUBAPI_FALLBACK=true 时才作为可选回退
let subConfig = "https://raw.githubusercontent.com/cmliu/ACL4SSR/main/Clash/config/ACL4SSR_Online_MultiCountry.ini"; //订阅配置文件；接入 Personal SubAPI 后建议改为 VFS 路径 config/ACL4SSR_Online_MultiCountry.ini
let subProtocol = 'https';

const ADMIN_COOKIE_NAME = 'cfsub_admin';
const ADMIN_SESSION_TTL = 30 * 24 * 60 * 60;
const ADMIN_FAIL_WINDOW_MS = 10 * 60 * 1000;
const ADMIN_MAX_FAILS = 10;
const ADMIN_AUTH_KV_KEY = 'ADMIN_AUTH.txt';
const ADMIN_PBKDF2_ITERATIONS = 120000;
const adminLoginFailures = new Map();
const SUB_NAME_KV_KEY = 'SUB_NAME.txt';
const SUB_NAME_MAX_LEN = 48;
const ADMIN_LOGIN_FAIL_KV_PREFIX = 'ADMIN_LOGIN_FAIL:';
const SOURCE_FETCH_MODE_KV_PREFIX = 'SOURCE_FETCH_MODE:';
const SUB_FETCH_CONCURRENCY_DEFAULT = 3;
const SUB_TOTAL_TIMEOUT_MS = 30000;
const SOURCE_RELAY_PREFER_MS = 6 * 60 * 60 * 1000;
const ADMIN_DEFAULT_TOKENS = new Set(['auto', 'sub', 'token', 'changeme', 'password', 'cf-workers-sub']);
// 本地化二维码库（@keeex/qrcodejs-kx 1.0.2，MIT），通过 /__assets/qrcode.min.js 同源提供，避免第三方 CDN 依赖。
const QRCODE_LIB_B64 = 'dmFyIFFSQ29kZTshZnVuY3Rpb24oKXtmdW5jdGlvbiB0KHQpe3RoaXMubW9kZT1yLk1PREVfOEJJVF9CWVRFLHRoaXMuZGF0YT10LHRoaXMucGFyc2VkRGF0YT1bXTtmb3IodmFyIGU9MCxvPXRoaXMuZGF0YS5sZW5ndGg7ZTxvO2UrKyl7dmFyIGk9W10sbj10aGlzLmRhdGEuY2hhckNvZGVBdChlKTtuPjY1NTM2PyhpWzBdPTI0MHwoMTgzNTAwOCZuKT4+PjE4LGlbMV09MTI4fCgyNTgwNDgmbik+Pj4xMixpWzJdPTEyOHwoNDAzMiZuKT4+PjYsaVszXT0xMjh8NjMmbik6bj4yMDQ4PyhpWzBdPTIyNHwoNjE0NDAmbik+Pj4xMixpWzFdPTEyOHwoNDAzMiZuKT4+PjYsaVsyXT0xMjh8NjMmbik6bj4xMjg/KGlbMF09MTkyfCgxOTg0Jm4pPj4+NixpWzFdPTEyOHw2MyZuKTppWzBdPW4sdGhpcy5wYXJzZWREYXRhLnB1c2goaSl9dGhpcy5wYXJzZWREYXRhPUFycmF5LnByb3RvdHlwZS5jb25jYXQuYXBwbHkoW10sdGhpcy5wYXJzZWREYXRhKSx0aGlzLnBhcnNlZERhdGEubGVuZ3RoIT10aGlzLmRhdGEubGVuZ3RoJiYodGhpcy5wYXJzZWREYXRhLnVuc2hpZnQoMTkxKSx0aGlzLnBhcnNlZERhdGEudW5zaGlmdCgxODcpLHRoaXMucGFyc2VkRGF0YS51bnNoaWZ0KDIzOSkpfWZ1bmN0aW9uIGUodCxlKXt0aGlzLnR5cGVOdW1iZXI9dCx0aGlzLmVycm9yQ29ycmVjdExldmVsPWUsdGhpcy5tb2R1bGVzPW51bGwsdGhpcy5tb2R1bGVDb3VudD0wLHRoaXMuZGF0YUNhY2hlPW51bGwsdGhpcy5kYXRhTGlzdD1bXX10LnByb3RvdHlwZT17Z2V0TGVuZ3RoOmZ1bmN0aW9uKHQpe3JldHVybiB0aGlzLnBhcnNlZERhdGEubGVuZ3RofSx3cml0ZTpmdW5jdGlvbih0KXtmb3IodmFyIGU9MCxyPXRoaXMucGFyc2VkRGF0YS5sZW5ndGg7ZTxyO2UrKyl0LnB1dCh0aGlzLnBhcnNlZERhdGFbZV0sOCl9fSxlLnByb3RvdHlwZT17YWRkRGF0YTpmdW5jdGlvbihlKXt2YXIgcj1uZXcgdChlKTt0aGlzLmRhdGFMaXN0LnB1c2gociksdGhpcy5kYXRhQ2FjaGU9bnVsbH0saXNEYXJrOmZ1bmN0aW9uKHQsZSl7aWYodDwwfHx0aGlzLm1vZHVsZUNvdW50PD10fHxlPDB8fHRoaXMubW9kdWxlQ291bnQ8PWUpdGhyb3cgbmV3IEVycm9yKHQrIiwiK2UpO3JldHVybiB0aGlzLm1vZHVsZXNbdF1bZV19LGdldE1vZHVsZUNvdW50OmZ1bmN0aW9uKCl7cmV0dXJuIHRoaXMubW9kdWxlQ291bnR9LG1ha2U6ZnVuY3Rpb24oKXt0aGlzLm1ha2VJbXBsKCExLHRoaXMuZ2V0QmVzdE1hc2tQYXR0ZXJuKCkpfSxtYWtlSW1wbDpmdW5jdGlvbih0LHIpe3RoaXMubW9kdWxlQ291bnQ9NCp0aGlzLnR5cGVOdW1iZXIrMTcsdGhpcy5tb2R1bGVzPW5ldyBBcnJheSh0aGlzLm1vZHVsZUNvdW50KTtmb3IodmFyIG89MDtvPHRoaXMubW9kdWxlQ291bnQ7bysrKXt0aGlzLm1vZHVsZXNbb109bmV3IEFycmF5KHRoaXMubW9kdWxlQ291bnQpO2Zvcih2YXIgaT0wO2k8dGhpcy5tb2R1bGVDb3VudDtpKyspdGhpcy5tb2R1bGVzW29dW2ldPW51bGx9dGhpcy5zZXR1cFBvc2l0aW9uUHJvYmVQYXR0ZXJuKDAsMCksdGhpcy5zZXR1cFBvc2l0aW9uUHJvYmVQYXR0ZXJuKHRoaXMubW9kdWxlQ291bnQtNywwKSx0aGlzLnNldHVwUG9zaXRpb25Qcm9iZVBhdHRlcm4oMCx0aGlzLm1vZHVsZUNvdW50LTcpLHRoaXMuc2V0dXBQb3NpdGlvbkFkanVzdFBhdHRlcm4oKSx0aGlzLnNldHVwVGltaW5nUGF0dGVybigpLHRoaXMuc2V0dXBUeXBlSW5mbyh0LHIpLHRoaXMudHlwZU51bWJlcj49NyYmdGhpcy5zZXR1cFR5cGVOdW1iZXIodCksbnVsbD09dGhpcy5kYXRhQ2FjaGUmJih0aGlzLmRhdGFDYWNoZT1lLmNyZWF0ZURhdGEodGhpcy50eXBlTnVtYmVyLHRoaXMuZXJyb3JDb3JyZWN0TGV2ZWwsdGhpcy5kYXRhTGlzdCkpLHRoaXMubWFwRGF0YSh0aGlzLmRhdGFDYWNoZSxyKX0sc2V0dXBQb3NpdGlvblByb2JlUGF0dGVybjpmdW5jdGlvbih0LGUpe2Zvcih2YXIgcj0tMTtyPD03O3IrKylpZighKHQrcjw9LTF8fHRoaXMubW9kdWxlQ291bnQ8PXQrcikpZm9yKHZhciBvPS0xO288PTc7bysrKWUrbzw9LTF8fHRoaXMubW9kdWxlQ291bnQ8PWUrb3x8KHRoaXMubW9kdWxlc1t0K3JdW2Urb109MDw9ciYmcjw9NiYmKDA9PW98fDY9PW8pfHwwPD1vJiZvPD02JiYoMD09cnx8Nj09cil8fDI8PXImJnI8PTQmJjI8PW8mJm88PTQpfSxnZXRCZXN0TWFza1BhdHRlcm46ZnVuY3Rpb24oKXtmb3IodmFyIHQ9MCxlPTAscj0wO3I8ODtyKyspe3RoaXMubWFrZUltcGwoITAscik7dmFyIG89Zy5nZXRMb3N0UG9pbnQodGhpcyk7KDA9PXJ8fHQ+bykmJih0PW8sZT1yKX1yZXR1cm4gZX0sY3JlYXRlTW92aWVDbGlwOmZ1bmN0aW9uKHQsZSxyKXt2YXIgbz10LmNyZWF0ZUVtcHR5TW92aWVDbGlwKGUscik7dGhpcy5tYWtlKCk7Zm9yKHZhciBpPTA7aTx0aGlzLm1vZHVsZXMubGVuZ3RoO2krKylmb3IodmFyIG49MSppLGE9MDthPHRoaXMubW9kdWxlc1tpXS5sZW5ndGg7YSsrKXt2YXIgcz0xKmE7dGhpcy5tb2R1bGVzW2ldW2FdJiYoby5iZWdpbkZpbGwoMCwxMDApLG8ubW92ZVRvKHMsbiksby5saW5lVG8ocysxLG4pLG8ubGluZVRvKHMrMSxuKzEpLG8ubGluZVRvKHMsbisxKSxvLmVuZEZpbGwoKSl9cmV0dXJuIG99LHNldHVwVGltaW5nUGF0dGVybjpmdW5jdGlvbigpe2Zvcih2YXIgdD04O3Q8dGhpcy5tb2R1bGVDb3VudC04O3QrKyludWxsPT10aGlzLm1vZHVsZXNbdF1bNl0mJih0aGlzLm1vZHVsZXNbdF1bNl09dCUyPT0wKTtmb3IodmFyIGU9ODtlPHRoaXMubW9kdWxlQ291bnQtODtlKyspbnVsbD09dGhpcy5tb2R1bGVzWzZdW2VdJiYodGhpcy5tb2R1bGVzWzZdW2VdPWUlMj09MCl9LHNldHVwUG9zaXRpb25BZGp1c3RQYXR0ZXJuOmZ1bmN0aW9uKCl7Zm9yKHZhciB0PWcuZ2V0UGF0dGVyblBvc2l0aW9uKHRoaXMudHlwZU51bWJlciksZT0wO2U8dC5sZW5ndGg7ZSsrKWZvcih2YXIgcj0wO3I8dC5sZW5ndGg7cisrKXt2YXIgbz10W2VdLGk9dFtyXTtpZihudWxsPT10aGlzLm1vZHVsZXNbb11baV0pZm9yKHZhciBuPS0yO248PTI7bisrKWZvcih2YXIgYT0tMjthPD0yO2ErKyl0aGlzLm1vZHVsZXNbbytuXVtpK2FdPS0yPT1ufHwyPT1ufHwtMj09YXx8Mj09YXx8MD09biYmMD09YX19LHNldHVwVHlwZU51bWJlcjpmdW5jdGlvbih0KXtmb3IodmFyIGU9Zy5nZXRCQ0hUeXBlTnVtYmVyKHRoaXMudHlwZU51bWJlcikscj0wO3I8MTg7cisrKXt2YXIgbz0hdCYmMT09KGU+PnImMSk7dGhpcy5tb2R1bGVzW01hdGguZmxvb3Ioci8zKV1bciUzK3RoaXMubW9kdWxlQ291bnQtOC0zXT1vfWZvcihyPTA7cjwxODtyKyspe289IXQmJjE9PShlPj5yJjEpO3RoaXMubW9kdWxlc1tyJTMrdGhpcy5tb2R1bGVDb3VudC04LTNdW01hdGguZmxvb3Ioci8zKV09b319LHNldHVwVHlwZUluZm86ZnVuY3Rpb24odCxlKXtmb3IodmFyIHI9dGhpcy5lcnJvckNvcnJlY3RMZXZlbDw8M3xlLG89Zy5nZXRCQ0hUeXBlSW5mbyhyKSxpPTA7aTwxNTtpKyspe3ZhciBuPSF0JiYxPT0obz4+aSYxKTtpPDY/dGhpcy5tb2R1bGVzW2ldWzhdPW46aTw4P3RoaXMubW9kdWxlc1tpKzFdWzhdPW46dGhpcy5tb2R1bGVzW3RoaXMubW9kdWxlQ291bnQtMTUraV1bOF09bn1mb3IoaT0wO2k8MTU7aSsrKXtuPSF0JiYxPT0obz4+aSYxKTtpPDg/dGhpcy5tb2R1bGVzWzhdW3RoaXMubW9kdWxlQ291bnQtaS0xXT1uOmk8OT90aGlzLm1vZHVsZXNbOF1bMTUtaS0xKzFdPW46dGhpcy5tb2R1bGVzWzhdWzE1LWktMV09bn10aGlzLm1vZHVsZXNbdGhpcy5tb2R1bGVDb3VudC04XVs4XT0hdH0sbWFwRGF0YTpmdW5jdGlvbih0LGUpe2Zvcih2YXIgcj0tMSxvPXRoaXMubW9kdWxlQ291bnQtMSxpPTcsbj0wLGE9dGhpcy5tb2R1bGVDb3VudC0xO2E+MDthLT0yKWZvcig2PT1hJiZhLS07Oyl7Zm9yKHZhciBzPTA7czwyO3MrKylpZihudWxsPT10aGlzLm1vZHVsZXNbb11bYS1zXSl7dmFyIGg9ITE7bjx0Lmxlbmd0aCYmKGg9MT09KHRbbl0+Pj5pJjEpKSxnLmdldE1hc2soZSxvLGEtcykmJihoPSFoKSx0aGlzLm1vZHVsZXNbb11bYS1zXT1oLC0xPT0tLWkmJihuKyssaT03KX1pZigobys9cik8MHx8dGhpcy5tb2R1bGVDb3VudDw9byl7by09cixyPS1yO2JyZWFrfX19fSxlLlBBRDA9MjM2LGUuUEFEMT0xNyxlLmNyZWF0ZURhdGE9ZnVuY3Rpb24odCxyLG8pe2Zvcih2YXIgaT1tLmdldFJTQmxvY2tzKHQsciksbj1uZXcgXyxhPTA7YTxvLmxlbmd0aDthKyspe3ZhciBzPW9bYV07bi5wdXQocy5tb2RlLDQpLG4ucHV0KHMuZ2V0TGVuZ3RoKCksZy5nZXRMZW5ndGhJbkJpdHMocy5tb2RlLHQpKSxzLndyaXRlKG4pfXZhciBoPTA7Zm9yKGE9MDthPGkubGVuZ3RoO2ErKyloKz1pW2FdLmRhdGFDb3VudDtpZihuLmdldExlbmd0aEluQml0cygpPjgqaCl0aHJvdyBuZXcgRXJyb3IoImNvZGUgbGVuZ3RoIG92ZXJmbG93LiAoIituLmdldExlbmd0aEluQml0cygpKyI+Iis4KmgrIikiKTtmb3Iobi5nZXRMZW5ndGhJbkJpdHMoKSs0PD04KmgmJm4ucHV0KDAsNCk7bi5nZXRMZW5ndGhJbkJpdHMoKSU4IT0wOyluLnB1dEJpdCghMSk7Zm9yKDshKG4uZ2V0TGVuZ3RoSW5CaXRzKCk+PTgqaHx8KG4ucHV0KGUuUEFEMCw4KSxuLmdldExlbmd0aEluQml0cygpPj04KmgpKTspbi5wdXQoZS5QQUQxLDgpO3JldHVybiBlLmNyZWF0ZUJ5dGVzKG4saSl9LGUuY3JlYXRlQnl0ZXM9ZnVuY3Rpb24odCxlKXtmb3IodmFyIHI9MCxvPTAsaT0wLG49bmV3IEFycmF5KGUubGVuZ3RoKSxhPW5ldyBBcnJheShlLmxlbmd0aCkscz0wO3M8ZS5sZW5ndGg7cysrKXt2YXIgaD1lW3NdLmRhdGFDb3VudCxsPWVbc10udG90YWxDb3VudC1oO289TWF0aC5tYXgobyxoKSxpPU1hdGgubWF4KGksbCksbltzXT1uZXcgQXJyYXkoaCk7Zm9yKHZhciB1PTA7dTxuW3NdLmxlbmd0aDt1KyspbltzXVt1XT0yNTUmdC5idWZmZXJbdStyXTtyKz1oO3ZhciBmPWcuZ2V0RXJyb3JDb3JyZWN0UG9seW5vbWlhbChsKSxkPW5ldyBwKG5bc10sZi5nZXRMZW5ndGgoKS0xKS5tb2QoZik7YVtzXT1uZXcgQXJyYXkoZi5nZXRMZW5ndGgoKS0xKTtmb3IodT0wO3U8YVtzXS5sZW5ndGg7dSsrKXt2YXIgYz11K2QuZ2V0TGVuZ3RoKCktYVtzXS5sZW5ndGg7YVtzXVt1XT1jPj0wP2QuZ2V0KGMpOjB9fXZhciBtPTA7Zm9yKHU9MDt1PGUubGVuZ3RoO3UrKyltKz1lW3VdLnRvdGFsQ291bnQ7dmFyIF89bmV3IEFycmF5KG0pLHY9MDtmb3IodT0wO3U8bzt1KyspZm9yKHM9MDtzPGUubGVuZ3RoO3MrKyl1PG5bc10ubGVuZ3RoJiYoX1t2KytdPW5bc11bdV0pO2Zvcih1PTA7dTxpO3UrKylmb3Iocz0wO3M8ZS5sZW5ndGg7cysrKXU8YVtzXS5sZW5ndGgmJihfW3YrK109YVtzXVt1XSk7cmV0dXJuIF99O2Zvcih2YXIgcj17TU9ERV9OVU1CRVI6MSxNT0RFX0FMUEhBX05VTToyLE1PREVfOEJJVF9CWVRFOjQsTU9ERV9LQU5KSTo4fSxvPXtMOjEsTTowLFE6MyxIOjJ9LGk9MCxuPTEsYT0yLHM9MyxoPTQsbD01LHU9NixmPTcsZz17UEFUVEVSTl9QT1NJVElPTl9UQUJMRTpbW10sWzYsMThdLFs2LDIyXSxbNiwyNl0sWzYsMzBdLFs2LDM0XSxbNiwyMiwzOF0sWzYsMjQsNDJdLFs2LDI2LDQ2XSxbNiwyOCw1MF0sWzYsMzAsNTRdLFs2LDMyLDU4XSxbNiwzNCw2Ml0sWzYsMjYsNDYsNjZdLFs2LDI2LDQ4LDcwXSxbNiwyNiw1MCw3NF0sWzYsMzAsNTQsNzhdLFs2LDMwLDU2LDgyXSxbNiwzMCw1OCw4Nl0sWzYsMzQsNjIsOTBdLFs2LDI4LDUwLDcyLDk0XSxbNiwyNiw1MCw3NCw5OF0sWzYsMzAsNTQsNzgsMTAyXSxbNiwyOCw1NCw4MCwxMDZdLFs2LDMyLDU4LDg0LDExMF0sWzYsMzAsNTgsODYsMTE0XSxbNiwzNCw2Miw5MCwxMThdLFs2LDI2LDUwLDc0LDk4LDEyMl0sWzYsMzAsNTQsNzgsMTAyLDEyNl0sWzYsMjYsNTIsNzgsMTA0LDEzMF0sWzYsMzAsNTYsODIsMTA4LDEzNF0sWzYsMzQsNjAsODYsMTEyLDEzOF0sWzYsMzAsNTgsODYsMTE0LDE0Ml0sWzYsMzQsNjIsOTAsMTE4LDE0Nl0sWzYsMzAsNTQsNzgsMTAyLDEyNiwxNTBdLFs2LDI0LDUwLDc2LDEwMiwxMjgsMTU0XSxbNiwyOCw1NCw4MCwxMDYsMTMyLDE1OF0sWzYsMzIsNTgsODQsMTEwLDEzNiwxNjJdLFs2LDI2LDU0LDgyLDExMCwxMzgsMTY2XSxbNiwzMCw1OCw4NiwxMTQsMTQyLDE3MF1dLEcxNToxMzM1LEcxODo3OTczLEcxNV9NQVNLOjIxNTIyLGdldEJDSFR5cGVJbmZvOmZ1bmN0aW9uKHQpe2Zvcih2YXIgZT10PDwxMDtnLmdldEJDSERpZ2l0KGUpLWcuZ2V0QkNIRGlnaXQoZy5HMTUpPj0wOyllXj1nLkcxNTw8Zy5nZXRCQ0hEaWdpdChlKS1nLmdldEJDSERpZ2l0KGcuRzE1KTtyZXR1cm4odDw8MTB8ZSleZy5HMTVfTUFTS30sZ2V0QkNIVHlwZU51bWJlcjpmdW5jdGlvbih0KXtmb3IodmFyIGU9dDw8MTI7Zy5nZXRCQ0hEaWdpdChlKS1nLmdldEJDSERpZ2l0KGcuRzE4KT49MDspZV49Zy5HMTg8PGcuZ2V0QkNIRGlnaXQoZSktZy5nZXRCQ0hEaWdpdChnLkcxOCk7cmV0dXJuIHQ8PDEyfGV9LGdldEJDSERpZ2l0OmZ1bmN0aW9uKHQpe2Zvcih2YXIgZT0wOzAhPXQ7KWUrKyx0Pj4+PTE7cmV0dXJuIGV9LGdldFBhdHRlcm5Qb3NpdGlvbjpmdW5jdGlvbih0KXtyZXR1cm4gZy5QQVRURVJOX1BPU0lUSU9OX1RBQkxFW3QtMV19LGdldE1hc2s6ZnVuY3Rpb24odCxlLHIpe3N3aXRjaCh0KXtjYXNlIGk6cmV0dXJuKGUrciklMj09MDtjYXNlIG46cmV0dXJuIGUlMj09MDtjYXNlIGE6cmV0dXJuIHIlMz09MDtjYXNlIHM6cmV0dXJuKGUrciklMz09MDtjYXNlIGg6cmV0dXJuKE1hdGguZmxvb3IoZS8yKStNYXRoLmZsb29yKHIvMykpJTI9PTA7Y2FzZSBsOnJldHVybiBlKnIlMitlKnIlMz09MDtjYXNlIHU6cmV0dXJuKGUqciUyK2UqciUzKSUyPT0wO2Nhc2UgZjpyZXR1cm4oZSpyJTMrKGUrciklMiklMj09MDtkZWZhdWx0OnRocm93IG5ldyBFcnJvcigiYmFkIG1hc2tQYXR0ZXJuOiIrdCl9fSxnZXRFcnJvckNvcnJlY3RQb2x5bm9taWFsOmZ1bmN0aW9uKHQpe2Zvcih2YXIgZT1uZXcgcChbMV0sMCkscj0wO3I8dDtyKyspZT1lLm11bHRpcGx5KG5ldyBwKFsxLGQuZ2V4cChyKV0sMCkpO3JldHVybiBlfSxnZXRMZW5ndGhJbkJpdHM6ZnVuY3Rpb24odCxlKXtpZigxPD1lJiZlPDEwKXN3aXRjaCh0KXtjYXNlIHIuTU9ERV9OVU1CRVI6cmV0dXJuIDEwO2Nhc2Ugci5NT0RFX0FMUEhBX05VTTpyZXR1cm4gOTtjYXNlIHIuTU9ERV84QklUX0JZVEU6Y2FzZSByLk1PREVfS0FOSkk6cmV0dXJuIDg7ZGVmYXVsdDp0aHJvdyBuZXcgRXJyb3IoIm1vZGU6Iit0KX1lbHNlIGlmKGU8Mjcpc3dpdGNoKHQpe2Nhc2Ugci5NT0RFX05VTUJFUjpyZXR1cm4gMTI7Y2FzZSByLk1PREVfQUxQSEFfTlVNOnJldHVybiAxMTtjYXNlIHIuTU9ERV84QklUX0JZVEU6cmV0dXJuIDE2O2Nhc2Ugci5NT0RFX0tBTkpJOnJldHVybiAxMDtkZWZhdWx0OnRocm93IG5ldyBFcnJvcigibW9kZToiK3QpfWVsc2V7aWYoIShlPDQxKSl0aHJvdyBuZXcgRXJyb3IoInR5cGU6IitlKTtzd2l0Y2godCl7Y2FzZSByLk1PREVfTlVNQkVSOnJldHVybiAxNDtjYXNlIHIuTU9ERV9BTFBIQV9OVU06cmV0dXJuIDEzO2Nhc2Ugci5NT0RFXzhCSVRfQllURTpyZXR1cm4gMTY7Y2FzZSByLk1PREVfS0FOSkk6cmV0dXJuIDEyO2RlZmF1bHQ6dGhyb3cgbmV3IEVycm9yKCJtb2RlOiIrdCl9fX0sZ2V0TG9zdFBvaW50OmZ1bmN0aW9uKHQpe2Zvcih2YXIgZT10LmdldE1vZHVsZUNvdW50KCkscj0wLG89MDtvPGU7bysrKWZvcih2YXIgaT0wO2k8ZTtpKyspe2Zvcih2YXIgbj0wLGE9dC5pc0RhcmsobyxpKSxzPS0xO3M8PTE7cysrKWlmKCEobytzPDB8fGU8PW8rcykpZm9yKHZhciBoPS0xO2g8PTE7aCsrKWkraDwwfHxlPD1pK2h8fDA9PXMmJjA9PWh8fGE9PXQuaXNEYXJrKG8rcyxpK2gpJiZuKys7bj41JiYocis9MytuLTUpfWZvcihvPTA7bzxlLTE7bysrKWZvcihpPTA7aTxlLTE7aSsrKXt2YXIgbD0wO3QuaXNEYXJrKG8saSkmJmwrKyx0LmlzRGFyayhvKzEsaSkmJmwrKyx0LmlzRGFyayhvLGkrMSkmJmwrKyx0LmlzRGFyayhvKzEsaSsxKSYmbCsrLDAhPWwmJjQhPWx8fChyKz0zKX1mb3Iobz0wO288ZTtvKyspZm9yKGk9MDtpPGUtNjtpKyspdC5pc0RhcmsobyxpKSYmIXQuaXNEYXJrKG8saSsxKSYmdC5pc0RhcmsobyxpKzIpJiZ0LmlzRGFyayhvLGkrMykmJnQuaXNEYXJrKG8saSs0KSYmIXQuaXNEYXJrKG8saSs1KSYmdC5pc0RhcmsobyxpKzYpJiYocis9NDApO2ZvcihpPTA7aTxlO2krKylmb3Iobz0wO288ZS02O28rKyl0LmlzRGFyayhvLGkpJiYhdC5pc0RhcmsobysxLGkpJiZ0LmlzRGFyayhvKzIsaSkmJnQuaXNEYXJrKG8rMyxpKSYmdC5pc0Rhcmsobys0LGkpJiYhdC5pc0Rhcmsobys1LGkpJiZ0LmlzRGFyayhvKzYsaSkmJihyKz00MCk7dmFyIHU9MDtmb3IoaT0wO2k8ZTtpKyspZm9yKG89MDtvPGU7bysrKXQuaXNEYXJrKG8saSkmJnUrKztyZXR1cm4gcis9MTAqKE1hdGguYWJzKDEwMCp1L2UvZS01MCkvNSl9fSxkPXtnbG9nOmZ1bmN0aW9uKHQpe2lmKHQ8MSl0aHJvdyBuZXcgRXJyb3IoImdsb2coIit0KyIpIik7cmV0dXJuIGQuTE9HX1RBQkxFW3RdfSxnZXhwOmZ1bmN0aW9uKHQpe2Zvcig7dDwwOyl0Kz0yNTU7Zm9yKDt0Pj0yNTY7KXQtPTI1NTtyZXR1cm4gZC5FWFBfVEFCTEVbdF19LEVYUF9UQUJMRTpuZXcgQXJyYXkoMjU2KSxMT0dfVEFCTEU6bmV3IEFycmF5KDI1Nil9LGM9MDtjPDg7YysrKWQuRVhQX1RBQkxFW2NdPTE8PGM7Zm9yKGM9ODtjPDI1NjtjKyspZC5FWFBfVEFCTEVbY109ZC5FWFBfVEFCTEVbYy00XV5kLkVYUF9UQUJMRVtjLTVdXmQuRVhQX1RBQkxFW2MtNl1eZC5FWFBfVEFCTEVbYy04XTtmb3IoYz0wO2M8MjU1O2MrKylkLkxPR19UQUJMRVtkLkVYUF9UQUJMRVtjXV09YztmdW5jdGlvbiBwKHQsZSl7aWYodm9pZCAwPT10Lmxlbmd0aCl0aHJvdyBuZXcgRXJyb3IodC5sZW5ndGgrIi8iK2UpO2Zvcih2YXIgcj0wO3I8dC5sZW5ndGgmJjA9PXRbcl07KXIrKzt0aGlzLm51bT1uZXcgQXJyYXkodC5sZW5ndGgtcitlKTtmb3IodmFyIG89MDtvPHQubGVuZ3RoLXI7bysrKXRoaXMubnVtW29dPXRbbytyXX1mdW5jdGlvbiBtKHQsZSl7dGhpcy50b3RhbENvdW50PXQsdGhpcy5kYXRhQ291bnQ9ZX1mdW5jdGlvbiBfKCl7dGhpcy5idWZmZXI9W10sdGhpcy5sZW5ndGg9MH1wLnByb3RvdHlwZT17Z2V0OmZ1bmN0aW9uKHQpe3JldHVybiB0aGlzLm51bVt0XX0sZ2V0TGVuZ3RoOmZ1bmN0aW9uKCl7cmV0dXJuIHRoaXMubnVtLmxlbmd0aH0sbXVsdGlwbHk6ZnVuY3Rpb24odCl7Zm9yKHZhciBlPW5ldyBBcnJheSh0aGlzLmdldExlbmd0aCgpK3QuZ2V0TGVuZ3RoKCktMSkscj0wO3I8dGhpcy5nZXRMZW5ndGgoKTtyKyspZm9yKHZhciBvPTA7bzx0LmdldExlbmd0aCgpO28rKyllW3Irb11ePWQuZ2V4cChkLmdsb2codGhpcy5nZXQocikpK2QuZ2xvZyh0LmdldChvKSkpO3JldHVybiBuZXcgcChlLDApfSxtb2Q6ZnVuY3Rpb24odCl7aWYodGhpcy5nZXRMZW5ndGgoKS10LmdldExlbmd0aCgpPDApcmV0dXJuIHRoaXM7Zm9yKHZhciBlPWQuZ2xvZyh0aGlzLmdldCgwKSktZC5nbG9nKHQuZ2V0KDApKSxyPW5ldyBBcnJheSh0aGlzLmdldExlbmd0aCgpKSxvPTA7bzx0aGlzLmdldExlbmd0aCgpO28rKylyW29dPXRoaXMuZ2V0KG8pO2ZvcihvPTA7bzx0LmdldExlbmd0aCgpO28rKylyW29dXj1kLmdleHAoZC5nbG9nKHQuZ2V0KG8pKStlKTtyZXR1cm4gbmV3IHAociwwKS5tb2QodCl9fSxtLlJTX0JMT0NLX1RBQkxFPVtbMSwyNiwxOV0sWzEsMjYsMTZdLFsxLDI2LDEzXSxbMSwyNiw5XSxbMSw0NCwzNF0sWzEsNDQsMjhdLFsxLDQ0LDIyXSxbMSw0NCwxNl0sWzEsNzAsNTVdLFsxLDcwLDQ0XSxbMiwzNSwxN10sWzIsMzUsMTNdLFsxLDEwMCw4MF0sWzIsNTAsMzJdLFsyLDUwLDI0XSxbNCwyNSw5XSxbMSwxMzQsMTA4XSxbMiw2Nyw0M10sWzIsMzMsMTUsMiwzNCwxNl0sWzIsMzMsMTEsMiwzNCwxMl0sWzIsODYsNjhdLFs0LDQzLDI3XSxbNCw0MywxOV0sWzQsNDMsMTVdLFsyLDk4LDc4XSxbNCw0OSwzMV0sWzIsMzIsMTQsNCwzMywxNV0sWzQsMzksMTMsMSw0MCwxNF0sWzIsMTIxLDk3XSxbMiw2MCwzOCwyLDYxLDM5XSxbNCw0MCwxOCwyLDQxLDE5XSxbNCw0MCwxNCwyLDQxLDE1XSxbMiwxNDYsMTE2XSxbMyw1OCwzNiwyLDU5LDM3XSxbNCwzNiwxNiw0LDM3LDE3XSxbNCwzNiwxMiw0LDM3LDEzXSxbMiw4Niw2OCwyLDg3LDY5XSxbNCw2OSw0MywxLDcwLDQ0XSxbNiw0MywxOSwyLDQ0LDIwXSxbNiw0MywxNSwyLDQ0LDE2XSxbNCwxMDEsODFdLFsxLDgwLDUwLDQsODEsNTFdLFs0LDUwLDIyLDQsNTEsMjNdLFszLDM2LDEyLDgsMzcsMTNdLFsyLDExNiw5MiwyLDExNyw5M10sWzYsNTgsMzYsMiw1OSwzN10sWzQsNDYsMjAsNiw0NywyMV0sWzcsNDIsMTQsNCw0MywxNV0sWzQsMTMzLDEwN10sWzgsNTksMzcsMSw2MCwzOF0sWzgsNDQsMjAsNCw0NSwyMV0sWzEyLDMzLDExLDQsMzQsMTJdLFszLDE0NSwxMTUsMSwxNDYsMTE2XSxbNCw2NCw0MCw1LDY1LDQxXSxbMTEsMzYsMTYsNSwzNywxN10sWzExLDM2LDEyLDUsMzcsMTNdLFs1LDEwOSw4NywxLDExMCw4OF0sWzUsNjUsNDEsNSw2Niw0Ml0sWzUsNTQsMjQsNyw1NSwyNV0sWzExLDM2LDEyLDcsMzcsMTNdLFs1LDEyMiw5OCwxLDEyMyw5OV0sWzcsNzMsNDUsMyw3NCw0Nl0sWzE1LDQzLDE5LDIsNDQsMjBdLFszLDQ1LDE1LDEzLDQ2LDE2XSxbMSwxMzUsMTA3LDUsMTM2LDEwOF0sWzEwLDc0LDQ2LDEsNzUsNDddLFsxLDUwLDIyLDE1LDUxLDIzXSxbMiw0MiwxNCwxNyw0MywxNV0sWzUsMTUwLDEyMCwxLDE1MSwxMjFdLFs5LDY5LDQzLDQsNzAsNDRdLFsxNyw1MCwyMiwxLDUxLDIzXSxbMiw0MiwxNCwxOSw0MywxNV0sWzMsMTQxLDExMyw0LDE0MiwxMTRdLFszLDcwLDQ0LDExLDcxLDQ1XSxbMTcsNDcsMjEsNCw0OCwyMl0sWzksMzksMTMsMTYsNDAsMTRdLFszLDEzNSwxMDcsNSwxMzYsMTA4XSxbMyw2Nyw0MSwxMyw2OCw0Ml0sWzE1LDU0LDI0LDUsNTUsMjVdLFsxNSw0MywxNSwxMCw0NCwxNl0sWzQsMTQ0LDExNiw0LDE0NSwxMTddLFsxNyw2OCw0Ml0sWzE3LDUwLDIyLDYsNTEsMjNdLFsxOSw0NiwxNiw2LDQ3LDE3XSxbMiwxMzksMTExLDcsMTQwLDExMl0sWzE3LDc0LDQ2XSxbNyw1NCwyNCwxNiw1NSwyNV0sWzM0LDM3LDEzXSxbNCwxNTEsMTIxLDUsMTUyLDEyMl0sWzQsNzUsNDcsMTQsNzYsNDhdLFsxMSw1NCwyNCwxNCw1NSwyNV0sWzE2LDQ1LDE1LDE0LDQ2LDE2XSxbNiwxNDcsMTE3LDQsMTQ4LDExOF0sWzYsNzMsNDUsMTQsNzQsNDZdLFsxMSw1NCwyNCwxNiw1NSwyNV0sWzMwLDQ2LDE2LDIsNDcsMTddLFs4LDEzMiwxMDYsNCwxMzMsMTA3XSxbOCw3NSw0NywxMyw3Niw0OF0sWzcsNTQsMjQsMjIsNTUsMjVdLFsyMiw0NSwxNSwxMyw0NiwxNl0sWzEwLDE0MiwxMTQsMiwxNDMsMTE1XSxbMTksNzQsNDYsNCw3NSw0N10sWzI4LDUwLDIyLDYsNTEsMjNdLFszMyw0NiwxNiw0LDQ3LDE3XSxbOCwxNTIsMTIyLDQsMTUzLDEyM10sWzIyLDczLDQ1LDMsNzQsNDZdLFs4LDUzLDIzLDI2LDU0LDI0XSxbMTIsNDUsMTUsMjgsNDYsMTZdLFszLDE0NywxMTcsMTAsMTQ4LDExOF0sWzMsNzMsNDUsMjMsNzQsNDZdLFs0LDU0LDI0LDMxLDU1LDI1XSxbMTEsNDUsMTUsMzEsNDYsMTZdLFs3LDE0NiwxMTYsNywxNDcsMTE3XSxbMjEsNzMsNDUsNyw3NCw0Nl0sWzEsNTMsMjMsMzcsNTQsMjRdLFsxOSw0NSwxNSwyNiw0NiwxNl0sWzUsMTQ1LDExNSwxMCwxNDYsMTE2XSxbMTksNzUsNDcsMTAsNzYsNDhdLFsxNSw1NCwyNCwyNSw1NSwyNV0sWzIzLDQ1LDE1LDI1LDQ2LDE2XSxbMTMsMTQ1LDExNSwzLDE0NiwxMTZdLFsyLDc0LDQ2LDI5LDc1LDQ3XSxbNDIsNTQsMjQsMSw1NSwyNV0sWzIzLDQ1LDE1LDI4LDQ2LDE2XSxbMTcsMTQ1LDExNV0sWzEwLDc0LDQ2LDIzLDc1LDQ3XSxbMTAsNTQsMjQsMzUsNTUsMjVdLFsxOSw0NSwxNSwzNSw0NiwxNl0sWzE3LDE0NSwxMTUsMSwxNDYsMTE2XSxbMTQsNzQsNDYsMjEsNzUsNDddLFsyOSw1NCwyNCwxOSw1NSwyNV0sWzExLDQ1LDE1LDQ2LDQ2LDE2XSxbMTMsMTQ1LDExNSw2LDE0NiwxMTZdLFsxNCw3NCw0NiwyMyw3NSw0N10sWzQ0LDU0LDI0LDcsNTUsMjVdLFs1OSw0NiwxNiwxLDQ3LDE3XSxbMTIsMTUxLDEyMSw3LDE1MiwxMjJdLFsxMiw3NSw0NywyNiw3Niw0OF0sWzM5LDU0LDI0LDE0LDU1LDI1XSxbMjIsNDUsMTUsNDEsNDYsMTZdLFs2LDE1MSwxMjEsMTQsMTUyLDEyMl0sWzYsNzUsNDcsMzQsNzYsNDhdLFs0Niw1NCwyNCwxMCw1NSwyNV0sWzIsNDUsMTUsNjQsNDYsMTZdLFsxNywxNTIsMTIyLDQsMTUzLDEyM10sWzI5LDc0LDQ2LDE0LDc1LDQ3XSxbNDksNTQsMjQsMTAsNTUsMjVdLFsyNCw0NSwxNSw0Niw0NiwxNl0sWzQsMTUyLDEyMiwxOCwxNTMsMTIzXSxbMTMsNzQsNDYsMzIsNzUsNDddLFs0OCw1NCwyNCwxNCw1NSwyNV0sWzQyLDQ1LDE1LDMyLDQ2LDE2XSxbMjAsMTQ3LDExNyw0LDE0OCwxMThdLFs0MCw3NSw0Nyw3LDc2LDQ4XSxbNDMsNTQsMjQsMjIsNTUsMjVdLFsxMCw0NSwxNSw2Nyw0NiwxNl0sWzE5LDE0OCwxMTgsNiwxNDksMTE5XSxbMTgsNzUsNDcsMzEsNzYsNDhdLFszNCw1NCwyNCwzNCw1NSwyNV0sWzIwLDQ1LDE1LDYxLDQ2LDE2XV0sbS5nZXRSU0Jsb2Nrcz1mdW5jdGlvbih0LGUpe3ZhciByPW0uZ2V0UnNCbG9ja1RhYmxlKHQsZSk7aWYodm9pZCAwPT1yKXRocm93IG5ldyBFcnJvcigiYmFkIHJzIGJsb2NrIEAgdHlwZU51bWJlcjoiK3QrIi9lcnJvckNvcnJlY3RMZXZlbDoiK2UpO2Zvcih2YXIgbz1yLmxlbmd0aC8zLGk9W10sbj0wO248bztuKyspZm9yKHZhciBhPXJbMypuKzBdLHM9clszKm4rMV0saD1yWzMqbisyXSxsPTA7bDxhO2wrKylpLnB1c2gobmV3IG0ocyxoKSk7cmV0dXJuIGl9LG0uZ2V0UnNCbG9ja1RhYmxlPWZ1bmN0aW9uKHQsZSl7c3dpdGNoKGUpe2Nhc2Ugby5MOnJldHVybiBtLlJTX0JMT0NLX1RBQkxFWzQqKHQtMSkrMF07Y2FzZSBvLk06cmV0dXJuIG0uUlNfQkxPQ0tfVEFCTEVbNCoodC0xKSsxXTtjYXNlIG8uUTpyZXR1cm4gbS5SU19CTE9DS19UQUJMRVs0Kih0LTEpKzJdO2Nhc2Ugby5IOnJldHVybiBtLlJTX0JMT0NLX1RBQkxFWzQqKHQtMSkrM107ZGVmYXVsdDpyZXR1cm59fSxfLnByb3RvdHlwZT17Z2V0OmZ1bmN0aW9uKHQpe3ZhciBlPU1hdGguZmxvb3IodC84KTtyZXR1cm4gMT09KHRoaXMuYnVmZmVyW2VdPj4+Ny10JTgmMSl9LHB1dDpmdW5jdGlvbih0LGUpe2Zvcih2YXIgcj0wO3I8ZTtyKyspdGhpcy5wdXRCaXQoMT09KHQ+Pj5lLXItMSYxKSl9LGdldExlbmd0aEluQml0czpmdW5jdGlvbigpe3JldHVybiB0aGlzLmxlbmd0aH0scHV0Qml0OmZ1bmN0aW9uKHQpe3ZhciBlPU1hdGguZmxvb3IodGhpcy5sZW5ndGgvOCk7dGhpcy5idWZmZXIubGVuZ3RoPD1lJiZ0aGlzLmJ1ZmZlci5wdXNoKDApLHQmJih0aGlzLmJ1ZmZlcltlXXw9MTI4Pj4+dGhpcy5sZW5ndGglOCksdGhpcy5sZW5ndGgrK319O3ZhciB2PVtbMTcsMTQsMTEsN10sWzMyLDI2LDIwLDE0XSxbNTMsNDIsMzIsMjRdLFs3OCw2Miw0NiwzNF0sWzEwNiw4NCw2MCw0NF0sWzEzNCwxMDYsNzQsNThdLFsxNTQsMTIyLDg2LDY0XSxbMTkyLDE1MiwxMDgsODRdLFsyMzAsMTgwLDEzMCw5OF0sWzI3MSwyMTMsMTUxLDExOV0sWzMyMSwyNTEsMTc3LDEzN10sWzM2NywyODcsMjAzLDE1NV0sWzQyNSwzMzEsMjQxLDE3N10sWzQ1OCwzNjIsMjU4LDE5NF0sWzUyMCw0MTIsMjkyLDIyMF0sWzU4Niw0NTAsMzIyLDI1MF0sWzY0NCw1MDQsMzY0LDI4MF0sWzcxOCw1NjAsMzk0LDMxMF0sWzc5Miw2MjQsNDQyLDMzOF0sWzg1OCw2NjYsNDgyLDM4Ml0sWzkyOSw3MTEsNTA5LDQwM10sWzEwMDMsNzc5LDU2NSw0MzldLFsxMDkxLDg1Nyw2MTEsNDYxXSxbMTE3MSw5MTEsNjYxLDUxMV0sWzEyNzMsOTk3LDcxNSw1MzVdLFsxMzY3LDEwNTksNzUxLDU5M10sWzE0NjUsMTEyNSw4MDUsNjI1XSxbMTUyOCwxMTkwLDg2OCw2NThdLFsxNjI4LDEyNjQsOTA4LDY5OF0sWzE3MzIsMTM3MCw5ODIsNzQyXSxbMTg0MCwxNDUyLDEwMzAsNzkwXSxbMTk1MiwxNTM4LDExMTIsODQyXSxbMjA2OCwxNjI4LDExNjgsODk4XSxbMjE4OCwxNzIyLDEyMjgsOTU4XSxbMjMwMywxODA5LDEyODMsOTgzXSxbMjQzMSwxOTExLDEzNTEsMTA1MV0sWzI1NjMsMTk4OSwxNDIzLDEwOTNdLFsyNjk5LDIwOTksMTQ5OSwxMTM5XSxbMjgwOSwyMjEzLDE1NzksMTIxOV0sWzI5NTMsMjMzMSwxNjYzLDEyNzNdXTtmdW5jdGlvbiBDKCl7dmFyIHQ9ITEsZT1uYXZpZ2F0b3IudXNlckFnZW50O2lmKC9hbmRyb2lkL2kudGVzdChlKSl7dD0hMDt2YXIgcj1lLnRvU3RyaW5nKCkubWF0Y2goL2FuZHJvaWQgKFswLTldXC5bMC05XSkvaSk7ciYmclsxXSYmKHQ9cGFyc2VGbG9hdChyWzFdKSl9cmV0dXJuIHR9dmFyIHc9ZnVuY3Rpb24oKXt2YXIgdD1mdW5jdGlvbih0LGUpe3RoaXMuX2VsPXQsdGhpcy5faHRPcHRpb249ZX07cmV0dXJuIHQucHJvdG90eXBlLmRyYXc9ZnVuY3Rpb24odCl7dmFyIGU9dGhpcy5faHRPcHRpb24scj10aGlzLl9lbCxvPXQuZ2V0TW9kdWxlQ291bnQoKTtNYXRoLmZsb29yKGUud2lkdGgvbyksTWF0aC5mbG9vcihlLmhlaWdodC9vKTtmdW5jdGlvbiBpKHQsZSl7dmFyIHI9ZG9jdW1lbnQuY3JlYXRlRWxlbWVudE5TKCJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyIsdCk7Zm9yKHZhciBvIGluIGUpZS5oYXNPd25Qcm9wZXJ0eShvKSYmci5zZXRBdHRyaWJ1dGUobyxlW29dKTtyZXR1cm4gcn10aGlzLmNsZWFyKCk7dmFyIG49aSgic3ZnIix7dmlld0JveDoiMCAwICIrU3RyaW5nKG8pKyIgIitTdHJpbmcobyksd2lkdGg6IjEwMCUiLGhlaWdodDoiMTAwJSIsZmlsbDplLmNvbG9yTGlnaHR9KTtuLnNldEF0dHJpYnV0ZU5TKCJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3htbG5zLyIsInhtbG5zOnhsaW5rIiwiaHR0cDovL3d3dy53My5vcmcvMTk5OS94bGluayIpLHIuYXBwZW5kQ2hpbGQobiksbi5hcHBlbmRDaGlsZChpKCJyZWN0Iix7ZmlsbDplLmNvbG9yTGlnaHQsd2lkdGg6IjEwMCUiLGhlaWdodDoiMTAwJSJ9KSksbi5hcHBlbmRDaGlsZChpKCJyZWN0Iix7ZmlsbDplLmNvbG9yRGFyayx3aWR0aDoiMSIsaGVpZ2h0OiIxIixpZDoidGVtcGxhdGUifSkpO2Zvcih2YXIgYT0wO2E8bzthKyspZm9yKHZhciBzPTA7czxvO3MrKylpZih0LmlzRGFyayhhLHMpKXt2YXIgaD1pKCJ1c2UiLHt4OlN0cmluZyhzKSx5OlN0cmluZyhhKX0pO2guc2V0QXR0cmlidXRlTlMoImh0dHA6Ly93d3cudzMub3JnLzE5OTkveGxpbmsiLCJocmVmIiwiI3RlbXBsYXRlIiksbi5hcHBlbmRDaGlsZChoKX19LHQucHJvdG90eXBlLmNsZWFyPWZ1bmN0aW9uKCl7Zm9yKDt0aGlzLl9lbC5oYXNDaGlsZE5vZGVzKCk7KXRoaXMuX2VsLnJlbW92ZUNoaWxkKHRoaXMuX2VsLmxhc3RDaGlsZCl9LHR9KCksRD0ic3ZnIj09PWRvY3VtZW50LmRvY3VtZW50RWxlbWVudC50YWdOYW1lLnRvTG93ZXJDYXNlKCk/dzoidW5kZWZpbmVkIj09dHlwZW9mIENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRD9mdW5jdGlvbigpe3ZhciB0PWZ1bmN0aW9uKHQsZSl7dGhpcy5fZWw9dCx0aGlzLl9odE9wdGlvbj1lfTtyZXR1cm4gdC5wcm90b3R5cGUuZHJhdz1mdW5jdGlvbih0KXtmb3IodmFyIGU9dGhpcy5faHRPcHRpb24scj10aGlzLl9lbCxvPXQuZ2V0TW9kdWxlQ291bnQoKSxpPU1hdGguZmxvb3IoZS53aWR0aC9vKSxuPU1hdGguZmxvb3IoZS5oZWlnaHQvbyksYT1bJzx0YWJsZSBzdHlsZT0iYm9yZGVyOjA7Ym9yZGVyLWNvbGxhcHNlOmNvbGxhcHNlOyI+J10scz0wO3M8bztzKyspe2EucHVzaCgiPHRyPiIpO2Zvcih2YXIgaD0wO2g8bztoKyspYS5wdXNoKCc8dGQgc3R5bGU9ImJvcmRlcjowO2JvcmRlci1jb2xsYXBzZTpjb2xsYXBzZTtwYWRkaW5nOjA7bWFyZ2luOjA7d2lkdGg6JytpKyJweDtoZWlnaHQ6IituKyJweDtiYWNrZ3JvdW5kLWNvbG9yOiIrKHQuaXNEYXJrKHMsaCk/ZS5jb2xvckRhcms6ZS5jb2xvckxpZ2h0KSsnOyI+PC90ZD4nKTthLnB1c2goIjwvdHI+Iil9YS5wdXNoKCI8L3RhYmxlPiIpLHIuaW5uZXJIVE1MPWEuam9pbigiIik7dmFyIGw9ci5jaGlsZE5vZGVzWzBdLHU9KGUud2lkdGgtbC5vZmZzZXRXaWR0aCkvMixmPShlLmhlaWdodC1sLm9mZnNldEhlaWdodCkvMjt1PjAmJmY+MCYmKGwuc3R5bGUubWFyZ2luPWYrInB4ICIrdSsicHgiKX0sdC5wcm90b3R5cGUuY2xlYXI9ZnVuY3Rpb24oKXt0aGlzLl9lbC5pbm5lckhUTUw9IiJ9LHR9KCk6ZnVuY3Rpb24oKXtmdW5jdGlvbiB0KCl7dGhpcy5fZWxJbWFnZS5zcmM9dGhpcy5fZWxDYW52YXMudG9EYXRhVVJMKCJpbWFnZS9wbmciKSx0aGlzLl9lbEltYWdlLnN0eWxlLmRpc3BsYXk9ImJsb2NrIix0aGlzLl9lbENhbnZhcy5zdHlsZS5kaXNwbGF5PSJub25lIn1pZih0aGlzLl9hbmRyb2lkJiZ0aGlzLl9hbmRyb2lkPD0yLjEpe3ZhciBlPTEvd2luZG93LmRldmljZVBpeGVsUmF0aW8scj1DYW52YXNSZW5kZXJpbmdDb250ZXh0MkQucHJvdG90eXBlLmRyYXdJbWFnZTtDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQucHJvdG90eXBlLmRyYXdJbWFnZT1mdW5jdGlvbih0LG8saSxuLGEscyxoLGwsdSl7aWYoIm5vZGVOYW1lImluIHQmJi9pbWcvaS50ZXN0KHQubm9kZU5hbWUpKWZvcih2YXIgZj1hcmd1bWVudHMubGVuZ3RoLTE7Zj49MTtmLS0pYXJndW1lbnRzW2ZdPWFyZ3VtZW50c1tmXSplO2Vsc2Ugdm9pZCAwPT09bCYmKGFyZ3VtZW50c1sxXSo9ZSxhcmd1bWVudHNbMl0qPWUsYXJndW1lbnRzWzNdKj1lLGFyZ3VtZW50c1s0XSo9ZSk7ci5hcHBseSh0aGlzLGFyZ3VtZW50cyl9fXZhciBvPWZ1bmN0aW9uKHQsZSl7dGhpcy5fYklzUGFpbnRlZD0hMSx0aGlzLl9hbmRyb2lkPUMoKSx0aGlzLl9odE9wdGlvbj1lLHRoaXMuX2VsQ2FudmFzPWRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoImNhbnZhcyIpLHRoaXMuX2VsQ2FudmFzLndpZHRoPWUud2lkdGgsdGhpcy5fZWxDYW52YXMuaGVpZ2h0PWUuaGVpZ2h0LHQuYXBwZW5kQ2hpbGQodGhpcy5fZWxDYW52YXMpLHRoaXMuX2VsPXQsdGhpcy5fb0NvbnRleHQ9dGhpcy5fZWxDYW52YXMuZ2V0Q29udGV4dCgiMmQiKSx0aGlzLl9iSXNQYWludGVkPSExLHRoaXMuX2VsSW1hZ2U9ZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgiaW1nIiksdGhpcy5fZWxJbWFnZS5hbHQ9IlNjYW4gbWUhIix0aGlzLl9lbEltYWdlLnN0eWxlLmRpc3BsYXk9Im5vbmUiLHRoaXMuX2VsLmFwcGVuZENoaWxkKHRoaXMuX2VsSW1hZ2UpLHRoaXMuX2JTdXBwb3J0RGF0YVVSST1udWxsfTtyZXR1cm4gby5wcm90b3R5cGUuZHJhdz1mdW5jdGlvbih0KXt2YXIgZT10aGlzLl9lbEltYWdlLHI9dGhpcy5fb0NvbnRleHQsbz10aGlzLl9odE9wdGlvbixpPXQuZ2V0TW9kdWxlQ291bnQoKSxuPW8ud2lkdGgvaSxhPW8uaGVpZ2h0L2kscz1NYXRoLnJvdW5kKG4pLGg9TWF0aC5yb3VuZChhKTtlLnN0eWxlLmRpc3BsYXk9Im5vbmUiLHRoaXMuY2xlYXIoKTtmb3IodmFyIGw9MDtsPGk7bCsrKWZvcih2YXIgdT0wO3U8aTt1Kyspe3ZhciBmPXQuaXNEYXJrKGwsdSksZz11Km4sZD1sKmE7ci5zdHJva2VTdHlsZT1mP28uY29sb3JEYXJrOm8uY29sb3JMaWdodCxyLmxpbmVXaWR0aD0xLHIuZmlsbFN0eWxlPWY/by5jb2xvckRhcms6by5jb2xvckxpZ2h0LHIuZmlsbFJlY3QoZyxkLG4sYSksci5zdHJva2VSZWN0KE1hdGguZmxvb3IoZykrLjUsTWF0aC5mbG9vcihkKSsuNSxzLGgpLHIuc3Ryb2tlUmVjdChNYXRoLmNlaWwoZyktLjUsTWF0aC5jZWlsKGQpLS41LHMsaCl9dGhpcy5fYklzUGFpbnRlZD0hMH0sby5wcm90b3R5cGUubWFrZUltYWdlPWZ1bmN0aW9uKCl7dGhpcy5fYklzUGFpbnRlZCYmZnVuY3Rpb24odCxlKXt2YXIgcj10aGlzO2lmKHIuX2ZGYWlsPWUsci5fZlN1Y2Nlc3M9dCxudWxsPT09ci5fYlN1cHBvcnREYXRhVVJJKXt2YXIgbz1kb2N1bWVudC5jcmVhdGVFbGVtZW50KCJpbWciKSxpPWZ1bmN0aW9uKCl7ci5fYlN1cHBvcnREYXRhVVJJPSExLHIuX2ZGYWlsJiZyLl9mRmFpbC5jYWxsKHIpfTtyZXR1cm4gby5vbmFib3J0PWksby5vbmVycm9yPWksby5vbmxvYWQ9ZnVuY3Rpb24oKXtyLl9iU3VwcG9ydERhdGFVUkk9ITAsci5fZlN1Y2Nlc3MmJnIuX2ZTdWNjZXNzLmNhbGwocil9LHZvaWQoby5zcmM9ImRhdGE6aW1hZ2UvZ2lmO2Jhc2U2NCxpVkJPUncwS0dnb0FBQUFOU1VoRVVnQUFBQVVBQUFBRkNBWUFBQUNOYnlibEFBQUFIRWxFUVZRSTEyUDQvLzgvdzM4R0lBWERJQktFMERIeGdsak5CQUFPOVRYTDBZNE9Id0FBQUFCSlJVNUVya0pnZ2c9PSIpfSEwPT09ci5fYlN1cHBvcnREYXRhVVJJJiZyLl9mU3VjY2Vzcz9yLl9mU3VjY2Vzcy5jYWxsKHIpOiExPT09ci5fYlN1cHBvcnREYXRhVVJJJiZyLl9mRmFpbCYmci5fZkZhaWwuY2FsbChyKX0uY2FsbCh0aGlzLHQpfSxvLnByb3RvdHlwZS5pc1BhaW50ZWQ9ZnVuY3Rpb24oKXtyZXR1cm4gdGhpcy5fYklzUGFpbnRlZH0sby5wcm90b3R5cGUuY2xlYXI9ZnVuY3Rpb24oKXt0aGlzLl9vQ29udGV4dC5jbGVhclJlY3QoMCwwLHRoaXMuX2VsQ2FudmFzLndpZHRoLHRoaXMuX2VsQ2FudmFzLmhlaWdodCksdGhpcy5fYklzUGFpbnRlZD0hMX0sby5wcm90b3R5cGUucm91bmQ9ZnVuY3Rpb24odCl7cmV0dXJuIHQ/TWF0aC5mbG9vcigxZTMqdCkvMWUzOnR9LG99KCk7ZnVuY3Rpb24gQSh0LGUpe2Zvcih2YXIgcj0xLGk9ZnVuY3Rpb24odCl7dmFyIGU9ZW5jb2RlVVJJKHQpLnRvU3RyaW5nKCkucmVwbGFjZSgvXCVbMC05YS1mQS1GXXsyfS9nLCJhIik7cmV0dXJuIGUubGVuZ3RoKyhlLmxlbmd0aCE9dD8zOjApfSh0KSxuPTAsYT12Lmxlbmd0aDtuPD1hO24rKyl7dmFyIHM9MDtzd2l0Y2goZSl7Y2FzZSBvLkw6cz12W25dWzBdO2JyZWFrO2Nhc2Ugby5NOnM9dltuXVsxXTticmVhaztjYXNlIG8uUTpzPXZbbl1bMl07YnJlYWs7Y2FzZSBvLkg6cz12W25dWzNdfWlmKGk8PXMpYnJlYWs7cisrfWlmKHI+di5sZW5ndGgpdGhyb3cgbmV3IEVycm9yKCJUb28gbG9uZyBkYXRhIik7cmV0dXJuIHJ9KFFSQ29kZT1mdW5jdGlvbih0LGUpe2lmKHRoaXMuX2h0T3B0aW9uPXt3aWR0aDoyNTYsaGVpZ2h0OjI1Nix0eXBlTnVtYmVyOjQsY29sb3JEYXJrOiIjMDAwMDAwIixjb2xvckxpZ2h0OiIjZmZmZmZmIixjb3JyZWN0TGV2ZWw6by5IfSwic3RyaW5nIj09dHlwZW9mIGUmJihlPXt0ZXh0OmV9KSxlKWZvcih2YXIgciBpbiBlKXRoaXMuX2h0T3B0aW9uW3JdPWVbcl07InN0cmluZyI9PXR5cGVvZiB0JiYodD1kb2N1bWVudC5nZXRFbGVtZW50QnlJZCh0KSksdGhpcy5faHRPcHRpb24udXNlU1ZHJiYoRD13KSx0aGlzLl9hbmRyb2lkPUMoKSx0aGlzLl9lbD10LHRoaXMuX29RUkNvZGU9bnVsbCx0aGlzLl9vRHJhd2luZz1uZXcgRCh0aGlzLl9lbCx0aGlzLl9odE9wdGlvbiksdGhpcy5faHRPcHRpb24udGV4dCYmdGhpcy5tYWtlQ29kZSh0aGlzLl9odE9wdGlvbi50ZXh0KX0pLnByb3RvdHlwZS5tYWtlQ29kZT1mdW5jdGlvbih0KXt0aGlzLl9vUVJDb2RlPW5ldyBlKEEodCx0aGlzLl9odE9wdGlvbi5jb3JyZWN0TGV2ZWwpLHRoaXMuX2h0T3B0aW9uLmNvcnJlY3RMZXZlbCksdGhpcy5fb1FSQ29kZS5hZGREYXRhKHQpLHRoaXMuX29RUkNvZGUubWFrZSgpLHRoaXMuX2VsLnRpdGxlPXQsdGhpcy5fb0RyYXdpbmcuZHJhdyh0aGlzLl9vUVJDb2RlKSx0aGlzLm1ha2VJbWFnZSgpfSxRUkNvZGUucHJvdG90eXBlLm1ha2VJbWFnZT1mdW5jdGlvbigpeyJmdW5jdGlvbiI9PXR5cGVvZiB0aGlzLl9vRHJhd2luZy5tYWtlSW1hZ2UmJighdGhpcy5fYW5kcm9pZHx8dGhpcy5fYW5kcm9pZD49MykmJnRoaXMuX29EcmF3aW5nLm1ha2VJbWFnZSgpfSxRUkNvZGUucHJvdG90eXBlLmNsZWFyPWZ1bmN0aW9uKCl7dGhpcy5fb0RyYXdpbmcuY2xlYXIoKX0sUVJDb2RlLkNvcnJlY3RMZXZlbD1vfSgpLCJ1bmRlZmluZWQiIT10eXBlb2YgbW9kdWxlJiYobW9kdWxlLmV4cG9ydHM9UVJDb2RlKTsK';

function htmlEscape(value) {
	return String(value == null ? '' : value)
		.replace(/&/g, '&amp;')
		.replace(/</g, '&lt;')
		.replace(/>/g, '&gt;')
		.replace(/"/g, '&quot;')
		.replace(/'/g, '&#39;');
}

function jsAttrString(value) {
	return htmlEscape(JSON.stringify(String(value == null ? '' : value)));
}

function isValidSubToken(value) {
	const s = String(value == null ? '' : value).trim();
	if (!s) return false;
	if (ADMIN_DEFAULT_TOKENS.has(s.toLowerCase())) return false;
	return s.length >= 6;
}

function adminSecurityHeaders(contentType = 'text/html; charset=utf-8') {
	return {
		'Content-Type': contentType,
		'Cache-Control': 'no-store',
		'X-Content-Type-Options': 'nosniff',
		'X-Frame-Options': 'DENY',
		'Referrer-Policy': 'no-referrer',
		'Permissions-Policy': 'camera=(), microphone=(), geolocation=(), payment=()',
		'Content-Security-Policy': "default-src 'none'; base-uri 'none'; frame-ancestors 'none'; form-action 'self'; img-src 'self' data:; font-src 'self' data:; style-src 'self' 'unsafe-inline'; script-src 'self' 'unsafe-inline'; connect-src 'self'",
	};
}

function adminSameOrigin(request, url) {
	const secFetchSite = String(request.headers.get('Sec-Fetch-Site') || '').toLowerCase();
	if (secFetchSite === 'cross-site') return false;
	const origin = request.headers.get('Origin');
	if (origin) {
		try {
			if (new URL(origin).origin !== url.origin) return false;
		} catch (_) {
			return false;
		}
	}
	const referer = request.headers.get('Referer');
	if (referer) {
		try {
			if (new URL(referer).origin !== url.origin) return false;
		} catch (_) {
			return false;
		}
	}
	return true;
}

function adminBytesToBase64(bytes) {
	let binary = '';
	for (let i = 0; i < bytes.length; i++) binary += String.fromCharCode(bytes[i]);
	return btoa(binary);
}

function adminBase64ToBytes(b64) {
	const binary = atob(String(b64 || ''));
	const out = new Uint8Array(binary.length);
	for (let i = 0; i < binary.length; i++) out[i] = binary.charCodeAt(i);
	return out;
}

function adminBytesToHex(bytes) {
	return Array.from(bytes).map(b => b.toString(16).padStart(2, '0')).join('');
}

function adminTimingSafeEqual(a, b) {
	const enc = new TextEncoder();
	const x = enc.encode(String(a));
	const y = enc.encode(String(b));
	if (x.length !== y.length) return false;
	let diff = 0;
	for (let i = 0; i < x.length; i++) diff |= x[i] ^ y[i];
	return diff === 0;
}

function adminGetCookie(request, name) {
	const cookie = request.headers.get('cookie') || '';
	for (const part of cookie.split(';')) {
		const i = part.indexOf('=');
		if (i > 0 && part.slice(0, i).trim() === name) {
			try { return decodeURIComponent(part.slice(i + 1).trim()); } catch (_) { return part.slice(i + 1).trim(); }
		}
	}
	return '';
}

async function adminReadStoredAuth(env) {
	if (!env || !env.KV) return null;
	try {
		const raw = await env.KV.get(ADMIN_AUTH_KV_KEY);
		if (!raw) return null;
		const obj = JSON.parse(raw);
		if (obj && obj.algo === 'PBKDF2-SHA256' && obj.salt && obj.hash && Number(obj.iterations) > 0) return obj;
	} catch (_) {}
	return null;
}

async function adminPasswordAvailable(env) {
	if (env && env.ADMIN_PASSWORD) return true;
	return !!(await adminReadStoredAuth(env));
}

async function adminDerivePasswordHash(password, saltBytes, iterations) {
	const enc = new TextEncoder();
	const key = await crypto.subtle.importKey('raw', enc.encode(String(password)), 'PBKDF2', false, ['deriveBits']);
	const bits = await crypto.subtle.deriveBits(
		{ name: 'PBKDF2', salt: saltBytes, iterations: iterations, hash: 'SHA-256' },
		key,
		256
	);
	return adminBytesToHex(new Uint8Array(bits));
}

async function adminVerifyPassword(env, password) {
	if (!password) return false;
	const stored = await adminReadStoredAuth(env);
	if (stored) {
		try {
			const hash = await adminDerivePasswordHash(password, adminBase64ToBytes(stored.salt), Number(stored.iterations));
			return adminTimingSafeEqual(hash, stored.hash);
		} catch (_) {
			return false;
		}
	}
	if (!env || !env.ADMIN_PASSWORD) return false;
	return adminTimingSafeEqual(password, env.ADMIN_PASSWORD);
}

async function adminSessionToken(env, exp, authOverride) {
	const enc = new TextEncoder();
	const stored = authOverride === undefined ? await adminReadStoredAuth(env) : authOverride;
	// 管理会话与管理密码绑定，不再依赖订阅 TOKEN，避免两类凭据耦合。
	const secret = stored
		? `${env.ADMIN_PASSWORD || ''}|${stored.hash}|${stored.updated || ''}|proxytide-admin-session-v3`
		: `${env.ADMIN_PASSWORD || ''}|proxytide-admin-session-v3`;
	const key = await crypto.subtle.importKey('raw', enc.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
	const sig = await crypto.subtle.sign('HMAC', key, enc.encode(`admin:${exp}`));
	return `${exp}.${adminBytesToHex(new Uint8Array(sig))}`;
}

async function adminVerifySession(request, env) {
	if (!(await adminPasswordAvailable(env))) return false;
	const value = adminGetCookie(request, ADMIN_COOKIE_NAME);
	if (!value) return false;
	const i = value.indexOf('.');
	if (i <= 0) return false;
	const exp = Number(value.slice(0, i));
	if (!Number.isFinite(exp) || exp < Math.floor(Date.now() / 1000)) return false;
	const expected = await adminSessionToken(env, exp);
	return adminTimingSafeEqual(value, expected);
}

function adminAuthJson(data, status = 200, extraHeaders = {}) {
	return new Response(JSON.stringify(data), {
		status,
		headers: {
			'Content-Type': 'application/json; charset=utf-8',
			'Cache-Control': 'no-store',
			'X-Content-Type-Options': 'nosniff',
			'Referrer-Policy': 'no-referrer',
			...extraHeaders
		}
	});
}

async function adminHandlePasswordChange(request, env) {
	if (request.method !== 'POST') return adminAuthJson({ ok: false, error: 'Method Not Allowed' }, 405);
	if (!(await adminVerifySession(request, env))) return adminAuthJson({ ok: false, error: '未登录或登录已过期' }, 401);
	if (!env.KV) return adminAuthJson({ ok: false, error: '当前站点未绑定 KV，无法保存新密码' }, 400);
	let payload = {};
	try {
		const text = await request.text();
		payload = JSON.parse(text);
	} catch (_) {
		return adminAuthJson({ ok: false, error: '请求格式无效' }, 400);
	}
	const currentPassword = String(payload.currentPassword || '');
	const newPassword = String(payload.newPassword || '');
	const confirmPassword = payload.confirmPassword === undefined ? newPassword : String(payload.confirmPassword || '');
	if (!currentPassword) return adminAuthJson({ ok: false, error: '请输入当前密码' }, 400);
	if (newPassword.length < 6 || newPassword.length > 128) return adminAuthJson({ ok: false, error: '新密码长度需为 6 到 128 位' }, 400);
	if (newPassword !== confirmPassword) return adminAuthJson({ ok: false, error: '两次输入的新密码不一致' }, 400);
	if (!(await adminVerifyPassword(env, currentPassword))) return adminAuthJson({ ok: false, error: '当前密码错误' }, 403);
	if (newPassword === currentPassword) return adminAuthJson({ ok: false, error: '新密码不能与当前密码相同' }, 400);
	const salt = crypto.getRandomValues(new Uint8Array(16));
	const hash = await adminDerivePasswordHash(newPassword, salt, ADMIN_PBKDF2_ITERATIONS);
	const stored = {
		v: 1,
		algo: 'PBKDF2-SHA256',
		iterations: ADMIN_PBKDF2_ITERATIONS,
		salt: adminBytesToBase64(salt),
		hash,
		updated: Date.now(),
	};
	await env.KV.put(ADMIN_AUTH_KV_KEY, JSON.stringify(stored));
	const exp = Math.floor(Date.now() / 1000) + ADMIN_SESSION_TTL;
	const session = await adminSessionToken(env, exp, stored);
	return adminAuthJson({ ok: true, message: '密码已修改，登录状态已更新' }, 200, {
		'Set-Cookie': `${ADMIN_COOKIE_NAME}=${session}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=${ADMIN_SESSION_TTL}`
	});
}

function adminSafeNext(next, env) {
	// 管理页登录后只回到根管理入口 "/"，不接受携带订阅 Token 或其他路径的 next，彻底避免开放重定向与 Token 回显。
	return '/';
}

function normalizeSubDisplayName(raw) {
	let s = String(raw == null ? '' : raw);
	s = s.replace(/[\u0000-\u001f\u007f\u200b-\u200f\u202a-\u202e\u2066-\u2069]/g, ' ');
	s = s.replace(/[\\/:*?"<>|]/g, ' ');
	s = s.replace(/\s+/g, ' ').trim();
	if (!s) return '';
	const chars = Array.from(s);
	if (chars.length > SUB_NAME_MAX_LEN) s = chars.slice(0, SUB_NAME_MAX_LEN).join('').trim();
	return s;
}

async function readSavedSubDisplayName(env) {
	if (!env || !env.KV) return '';
	try {
		const raw = await env.KV.get(SUB_NAME_KV_KEY);
		return normalizeSubDisplayName(raw || '');
	} catch (_) {
		return '';
	}
}

function defaultSubDisplayName(env, url) {
	const envName = normalizeSubDisplayName(env && env.SUBNAME);
	if (envName && envName.toLowerCase() !== SUB_NAME_LEGACY_DEFAULT) return envName;
	const host = normalizeSubDisplayName((url && url.hostname) || '');
	return host || 'subscription';
}

async function resolveSubDisplayName(env, url) {
	const saved = await readSavedSubDisplayName(env);
	return saved || defaultSubDisplayName(env, url);
}

function buildSubContentDisposition(name, fallbackHost) {
	const display = normalizeSubDisplayName(name) || normalizeSubDisplayName(fallbackHost) || 'subscription';
	let ascii = display.replace(/[^\x20-\x7E]/g, '').replace(/["\\]/g, '').trim();
	if (!ascii || !/[A-Za-z0-9]/.test(ascii)) ascii = String(fallbackHost || '').replace(/[^A-Za-z0-9._-]/g, '') || 'subscription';
	return 'attachment; filename="' + ascii + '"; filename*=UTF-8\'\'' + encodeURIComponent(display);
}

async function handleSubName(request, env) {
	if (!(await adminVerifySession(request, env))) return adminAuthJson({ ok: false, error: '未登录或登录已过期' }, 401);
	const url = new URL(request.url);
	const defaultName = defaultSubDisplayName(env, url);
	if (request.method === 'GET') {
		const saved = await readSavedSubDisplayName(env);
		return adminAuthJson({ ok: true, name: saved || defaultName, saved, defaultName, isDefault: !saved, hostName: url.hostname });
	}
	if (request.method !== 'POST') return adminAuthJson({ ok: false, error: 'Method Not Allowed' }, 405);
	if (!env || !env.KV) return adminAuthJson({ ok: false, error: '当前站点未绑定 KV，无法保存订阅显示名称' }, 400);
	let body = null;
	try { body = await request.json(); } catch (_) {}
	if (!body || typeof body !== 'object' || Array.isArray(body)) return adminAuthJson({ ok: false, error: '请求格式无效' }, 400);
	const rawName = body.name === undefined || body.name === null ? '' : String(body.name);
	if (Array.from(rawName.trim()).length > SUB_NAME_MAX_LEN) {
		return adminAuthJson({ ok: false, error: '名称最长 ' + SUB_NAME_MAX_LEN + ' 个字符' }, 400);
	}
	const name = normalizeSubDisplayName(rawName);
	if (!name) {
		await env.KV.delete(SUB_NAME_KV_KEY);
		return adminAuthJson({ ok: true, name: defaultName, saved: '', defaultName, isDefault: true, message: '已恢复默认显示名称：' + defaultName });
	}
	await env.KV.put(SUB_NAME_KV_KEY, name);
	return adminAuthJson({ ok: true, name, saved: name, defaultName, isDefault: false, message: '已保存，订阅导入后将显示：' + name });
}

function adminLoginHtml(next, error = '', configured = true) {
	const title = htmlEscape(FileName || 'ProxyTide');
	const errHtml = error ? `<div class="err" role="alert" aria-live="polite"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7.5v5.2"/><path d="M12 16.4h.01"/></svg><span>${htmlEscape(error)}</span></div>` : '';
	const formHtml = configured ? `
					<form id="loginForm" method="POST" action="/__auth/login">
						<div class="field-head">
							<label class="field-label" for="password">管理密码</label>
							<span class="field-meta">区分大小写</span>
						</div>
						<div class="field">
							<input id="password" name="password" type="password" placeholder="请输入管理密码" autocomplete="current-password" autofocus required>
							<button class="eye" id="eyeBtn" type="button" aria-label="显示密码" aria-pressed="false">
								<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2.5 12S6 5.8 12 5.8 21.5 12 21.5 12 18 18.2 12 18.2 2.5 12 2.5 12Z"/><circle cx="12" cy="12" r="2.8"/></svg>
							</button>
						</div>
						<p class="caps" id="caps" hidden>大写锁定已开启</p>
						<button class="submit" id="submitBtn" type="submit">
							<span class="left">
								<span class="spinner" aria-hidden="true"></span>
								<span id="submitText">进入管理页</span>
							</span>
							<svg class="arrow" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h13"/><path d="m13 6 6 6-6 6"/></svg>
						</button>
					</form>` : `<div class="err" role="alert"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7.5v5.2"/><path d="M12 16.4h.01"/></svg><span>尚未配置管理密码，请在 Cloudflare Pages 项目的环境变量中添加名为 <strong>ADMIN_PASSWORD</strong> 的变量。</span></div>`;
	return `<!DOCTYPE html>
<html lang="zh-CN">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="referrer" content="no-referrer">
<title>${title} · 管理登录</title>
<style>
  :root{
    --paper:#f6f5f0;
    --ink:#15191f;
    --muted:#6b7280;
    --soft:#93968f;
    --line:#d8d5cb;
    --line-strong:#b9b6aa;
    --teal:#0f766e;
    --teal-soft:#e7f3f1;
    --danger:#b42318;
    --danger-bg:#fbeeea;
  }
  *{box-sizing:border-box}
  html,body{height:100%}
  body{
    margin:0;
    min-height:100dvh;
    color:var(--ink);
    background:
      radial-gradient(760px 480px at 88% 4%, rgba(15,118,110,.065), transparent 65%),
      radial-gradient(rgba(21,25,31,.045) 1px, transparent 1px),
      var(--paper);
    background-size:auto, 22px 22px, auto;
    font-family:-apple-system,BlinkMacSystemFont,"Segoe UI","PingFang SC","Hiragino Sans GB","Microsoft YaHei",sans-serif;
    -webkit-font-smoothing:antialiased;
  }
  .page{width:100%;max-width:1160px;min-height:100dvh;margin:0 auto;padding:28px 40px 24px;display:flex;flex-direction:column}
  .topbar{display:flex;align-items:center;justify-content:space-between;gap:16px}
  .wordmark{display:inline-flex;align-items:center;gap:11px;color:var(--ink);text-decoration:none;white-space:nowrap;flex:none}
  .wordmark .stamp{width:30px;height:30px;display:inline-flex;align-items:center;justify-content:center;border:1.5px solid var(--ink);border-radius:8px;color:var(--teal);flex:none}
  .wordmark-text{display:flex;flex-direction:column;gap:1px;line-height:1.15}
  .wordmark-text b{font-size:13px;font-weight:700;letter-spacing:.04em;color:var(--ink)}
  .wordmark-text small{font-size:9px;font-weight:600;letter-spacing:.035em;color:#7c837d}
  .top-right{display:flex;align-items:center;gap:12px;color:var(--soft);font-size:11px;letter-spacing:.1em;text-transform:uppercase}
  .top-right .status{display:inline-flex;align-items:center;gap:6px}
  .top-right .status i{width:6px;height:6px;border-radius:50%;background:var(--teal)}
  .main{flex:1;display:grid;grid-template-columns:minmax(0,540px) 1fr;align-items:center;gap:64px;padding:56px 0 46px}
  .content{width:100%;animation:fade .55s cubic-bezier(.22,1,.36,1) both}
  .content.shake{animation:shake .36s ease}
  .kicker{display:flex;align-items:center;gap:12px;margin:0 0 22px;color:var(--teal);font-size:11px;font-weight:700;letter-spacing:.16em;text-transform:uppercase}
  .kicker::before{content:"";width:30px;height:1.5px;background:var(--teal)}
  h1{margin:0;font-size:clamp(36px,4.6vw,48px);line-height:1.2;font-weight:700;letter-spacing:-.045em;color:var(--ink)}
  h1 span{color:var(--teal)}
  .sub{margin:16px 0 34px;max-width:420px;color:var(--muted);font-size:14.5px;line-height:1.8}
  .err{display:flex;gap:9px;align-items:flex-start;margin:0 0 22px;padding:11px 13px;border-left:3px solid var(--danger);border-radius:4px 10px 10px 4px;background:var(--danger-bg);color:var(--danger);font-size:13px;line-height:1.55}
  .err svg{flex:none;width:17px;height:17px;margin-top:1px}
  .field-head{display:flex;align-items:baseline;justify-content:space-between;gap:12px;margin-bottom:2px}
  .field-label{color:#3f464f;font-size:12px;font-weight:600;letter-spacing:.06em}
  .field-meta{color:var(--soft);font-size:11px;letter-spacing:.03em}
  .field{position:relative;display:flex;align-items:center;border-bottom:1.5px solid var(--line-strong);transition:border-color .18s ease,box-shadow .18s ease}
  .field:focus-within{border-color:var(--teal);box-shadow:0 1.5px 0 var(--teal)}
  input[type="password"],input[type="text"]{width:100%;height:54px;padding:0 46px 0 0;border:0;outline:0;background:transparent;color:var(--ink);font:inherit;font-size:17px;letter-spacing:.01em}
  input::placeholder{color:#a7a9a1;font-size:15px;letter-spacing:0}
  .eye{position:absolute;right:-4px;width:38px;height:38px;display:flex;align-items:center;justify-content:center;border:0;border-radius:9px;background:transparent;color:#8a8d85;cursor:pointer;transition:background .16s ease,color .16s ease}
  .eye:hover{background:rgba(15,118,110,.08);color:var(--teal)}
  .eye:focus-visible{outline:2px solid var(--teal);outline-offset:1px}
  .caps{margin:8px 0 0;font-size:12px;color:#b45309}
  .submit{width:100%;height:54px;margin-top:26px;padding:0 20px;display:flex;align-items:center;justify-content:space-between;border:0;border-radius:12px;background:var(--ink);color:#fbfbf8;font:inherit;font-size:15px;font-weight:600;letter-spacing:.01em;cursor:pointer;box-shadow:0 14px 26px -16px rgba(21,25,31,.65);transition:background .18s ease,transform .18s ease,box-shadow .18s ease}
  .submit:hover{background:var(--teal);transform:translateY(-1px);box-shadow:0 16px 28px -16px rgba(15,118,110,.55)}
  .submit:active{transform:none}
  .submit:focus-visible{outline:2px solid var(--teal);outline-offset:3px}
  .submit:disabled{opacity:.86;cursor:wait;transform:none}
  .submit .left{display:inline-flex;align-items:center;gap:9px}
  .spinner{display:none;width:16px;height:16px;border:2px solid rgba(255,255,255,.3);border-top-color:#fff;border-radius:50%;animation:spin .7s linear infinite}
  .submit.loading .spinner{display:block}
  .submit.loading .arrow{display:none}
  .arrow{width:18px;height:18px;transition:transform .18s ease}
  .submit:hover .arrow{transform:translateX(3px)}
  .note{display:flex;align-items:center;gap:8px;margin-top:20px;color:var(--soft);font-size:12px;line-height:1.5}
  .note svg{width:14px;height:14px;flex:none}
  .decor{position:relative;display:flex;align-items:center;justify-content:center;min-height:360px;pointer-events:none}
  .decor .ring{position:relative;width:300px;height:300px;border:1px solid var(--line);border-radius:50%;display:flex;align-items:center;justify-content:center}
  .decor .ring::before{content:"";position:absolute;inset:26px;border:1px dashed #c8c5ba;border-radius:50%}
  .decor .ring::after{content:"";position:absolute;top:50%;left:0;right:0;height:1px;background:linear-gradient(90deg,transparent,var(--line) 18%,var(--line) 82%,transparent)}
  .decor .core{position:relative;z-index:1;width:86px;height:86px;display:flex;align-items:center;justify-content:center;border-radius:24px;background:var(--teal);color:#fff;box-shadow:0 16px 36px -14px rgba(15,118,110,.55)}
  .decor .dot{position:absolute;width:8px;height:8px;border-radius:50%;background:var(--teal)}
  .decor .dot.d1{top:27px;left:84px}
  .decor .dot.d2{bottom:52px;right:46px;background:var(--ink)}
  .decor .caption{position:absolute;right:6px;bottom:22px;max-width:150px;color:#9a9d95;font-size:10px;line-height:1.7;letter-spacing:.12em;text-transform:uppercase;text-align:right}
  .decor .index{position:absolute;left:12px;top:26px;color:#a9aba3;font-size:11px;letter-spacing:.12em}
  .footer{display:flex;align-items:center;justify-content:space-between;gap:16px;padding-top:18px;border-top:1px solid var(--line);color:#9a9d95;font-size:11.5px;line-height:1.5}
  .footer span{display:inline-flex;align-items:center;gap:7px}
  .footer i{width:5px;height:5px;border-radius:50%;background:var(--teal)}
  [hidden]{display:none!important}
  @keyframes fade{from{opacity:0;transform:translateY(12px)}to{opacity:1;transform:none}}
  @keyframes shake{10%,90%{transform:translateX(-1px)}20%,80%{transform:translateX(2px)}30%,50%,70%{transform:translateX(-4px)}40%,60%{transform:translateX(4px)}}
  @keyframes spin{to{transform:rotate(360deg)}}
  @media (max-width:900px){
    .main{grid-template-columns:1fr;gap:0;padding:48px 0 40px}
    .decor{display:none}
    .content{max-width:540px;margin:0 auto}
  }
  @media (max-width:560px){
    .page{padding:22px 22px 20px}
    .top-right .status{display:none}
    .main{padding:40px 0 34px}
    h1{font-size:34px}
    .sub{margin-bottom:28px}
    .footer{flex-direction:column;align-items:flex-start;gap:6px}
  }
  @media (prefers-reduced-motion:reduce){*{animation-duration:.01ms!important;transition-duration:.01ms!important}}
</style>
</head>
<body>
<div class="page">
  <header class="topbar">
    <div class="wordmark">
      <span class="stamp" aria-hidden="true">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3 5 6v5.5c0 4.4 2.9 7.6 7 9.5 4.1-1.9 7-5.1 7-9.5V6l-7-3Z"/><path d="m9.2 12.1 2 2 3.7-4"/></svg>
      </span>
      <span class="wordmark-text"><b>订阅管理器</b><small>by Woo Sphinx</small></span>
    </div>
    <div class="top-right">
      <span class="status"><i></i><span>Private Access</span></span>
    </div>
  </header>

  <main class="main">
    <section class="content" id="content">
      <p class="kicker">管理入口 · 01</p>
      <h1>输入密码，<br>进入<span>管理页</span>。</h1>
      <p class="sub">管理页面已加密，请输入密码后继续。</p>
      ${errHtml}
      ${formHtml}
      <p class="note">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="5" y="10.5" width="14" height="9.5" rx="2.2"/><path d="M8.5 10.5V7.8a3.5 3.5 0 0 1 7 0v2.7"/></svg>
        <span>仅用于本人管理订阅，登录状态保持 30 天</span>
      </p>
    </section>

    <aside class="decor" aria-hidden="true">
      <div class="ring">
        <span class="core">
          <svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="10.5" width="14" height="9.5" rx="2.2"/><path d="M8.5 10.5V7.8a3.5 3.5 0 0 1 7 0v2.7"/><path d="M12 14.6v2.1"/></svg>
        </span>
        <i class="dot d1"></i>
        <i class="dot d2"></i>
      </div>
      <span class="index">PRIVATE / 01</span>
      <span class="caption">Authorized access only<br>订阅管理 · 私有入口</span>
    </aside>
  </main>

  <footer class="footer">
    <span><i></i><span>${title} · 管理登录</span></span>
    <span>受密码保护</span>
  </footer>
</div>
<script>
(function(){
  const form = document.getElementById('loginForm');
  const pwd = document.getElementById('password');
  const eyeBtn = document.getElementById('eyeBtn');
  const caps = document.getElementById('caps');
  if (!pwd) return;
  const eyeOpen = '<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2.5 12S6 5.8 12 5.8 21.5 12 21.5 12 18 18.2 12 18.2 2.5 12 2.5 12Z"/><circle cx="12" cy="12" r="2.8"/></svg>';
  const eyeOff = '<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m3 3 18 18"/><path d="M10.6 6.1c.46-.1.93-.15 1.4-.15 6 0 9.5 6.05 9.5 6.05a15.7 15.7 0 0 1-3.16 3.78"/><path d="M6.5 7.7A15.5 15.5 0 0 0 2.5 12S6 18.05 12 18.05c1.36 0 2.6-.3 3.72-.78"/><path d="M9.9 9.9a3 3 0 0 0 4.2 4.2"/></svg>';
  if (eyeBtn) {
    eyeBtn.addEventListener('click', function(){
      const show = pwd.type === 'password';
      pwd.type = show ? 'text' : 'password';
      eyeBtn.innerHTML = show ? eyeOff : eyeOpen;
      eyeBtn.setAttribute('aria-label', show ? '隐藏密码' : '显示密码');
      eyeBtn.setAttribute('aria-pressed', String(show));
      pwd.focus();
    });
  }
  pwd.addEventListener('keyup', function(e){
    if (caps) caps.hidden = !(e.getModifierState && e.getModifierState('CapsLock'));
  });
  if (form) {
    form.addEventListener('submit', function(){
      const btn = document.getElementById('submitBtn');
      const label = document.getElementById('submitText');
      if (btn) btn.classList.add('loading');
      if (label) label.textContent = '正在验证…';
    });
  }
})();
</script>
</body>
</html>`;
}

function adminNoKvHtml() {
	return `<!DOCTYPE html><html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="referrer" content="no-referrer"><title>${htmlEscape(FileName)} · 管理说明</title><style>body{font-family:-apple-system,BlinkMacSystemFont,"Segoe UI","Microsoft YaHei",sans-serif;background:#f2f4f7;margin:0;padding:30px;color:#222}.box{max-width:560px;margin:40px auto;background:#fff;border-radius:12px;padding:28px;box-shadow:0 8px 24px rgba(0,0,0,.07)}a{color:#2563eb}</style></head><body><div class="box"><h2>当前项目未绑定 KV</h2><p>该 Pages 项目没有绑定 KV 命名空间，无法使用在线编辑界面。订阅仍可正常拉取；如需在线编辑，请绑定 KV 后重新访问。</p><p><a href="/__auth/logout">退出登录</a></p></div></body></html>`;
}

async function adminLoginFailureKey(ip) {
	const data = new TextEncoder().encode('proxytide-login:' + String(ip || 'unknown'));
	const digest = await crypto.subtle.digest('SHA-256', data);
	return ADMIN_LOGIN_FAIL_KV_PREFIX + adminBytesToHex(new Uint8Array(digest)).slice(0, 40);
}

async function adminReadFailureState(env, ip, now) {
	let state = null;
	const mem = adminLoginFailures.get(ip);
	if (mem && (mem.expiresAt > now || mem.lockUntil > now)) state = { count: mem.count || 0, expiresAt: mem.expiresAt || 0, lockUntil: mem.lockUntil || 0 };
	if (env && env.KV) {
		try {
			const raw = await env.KV.get(await adminLoginFailureKey(ip));
			if (raw) {
				const obj = JSON.parse(raw);
				if (obj && typeof obj === 'object') {
					const kvState = {
						count: Number(obj.count) || 0,
						expiresAt: Number(obj.expiresAt) || 0,
						lockUntil: Number(obj.lockUntil) || 0
					};
					// 合并内存与 KV，避免只依赖单个 isolate 的内存计数
					if (!state) state = kvState;
					else state = {
						count: Math.max(state.count, kvState.count),
						expiresAt: Math.max(state.expiresAt, kvState.expiresAt),
						lockUntil: Math.max(state.lockUntil, kvState.lockUntil)
					};
				}
			}
		} catch (_) {}
	}
	return state;
}

async function adminWriteFailureState(env, ip, state) {
	adminLoginFailures.set(ip, state);
	if (adminLoginFailures.size > 500) {
		const now = Date.now();
		for (const [k, v] of adminLoginFailures) if (v.expiresAt < now && v.lockUntil < now) adminLoginFailures.delete(k);
	}
	if (env && env.KV) {
		try {
			const ttl = Math.max(120, Math.ceil(((state.lockUntil || state.expiresAt) - Date.now()) / 1000) + 60);
			await env.KV.put(await adminLoginFailureKey(ip), JSON.stringify(state), { expirationTtl: Math.min(86400, ttl) });
		} catch (_) {}
	}
}

async function adminClearFailureState(env, ip) {
	adminLoginFailures.delete(ip);
	if (env && env.KV) {
		try { await env.KV.delete(await adminLoginFailureKey(ip)); } catch (_) {}
	}
}

function adminAuthHtmlResponse(body, status = 200, extraHeaders = {}) {
	return new Response(body, {
		status,
		headers: { ...adminSecurityHeaders('text/html; charset=utf-8'), ...extraHeaders }
	});
}

async function adminHandleAuth(request, env, url) {
	if (url.pathname === '/__auth/logout') {
		return new Response(null, {
			status: 302,
			headers: {
				...adminSecurityHeaders('text/plain; charset=utf-8'),
				'Location': '/',
				'Set-Cookie': `${ADMIN_COOKIE_NAME}=; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=0`
			}
		});
	}
	if (request.method === 'GET' || request.method === 'HEAD') {
		if (await adminVerifySession(request, env)) {
			return new Response(null, { status: 302, headers: { ...adminSecurityHeaders('text/plain; charset=utf-8'), 'Location': '/' } });
		}
		return adminAuthHtmlResponse(adminLoginHtml('/', '', await adminPasswordAvailable(env)), 200);
	}
	if (request.method !== 'POST') {
		return new Response('Method Not Allowed', { status: 405, headers: { 'Allow': 'GET, POST', ...adminSecurityHeaders('text/plain; charset=utf-8') } });
	}
	if (!adminSameOrigin(request, url)) {
		return adminAuthHtmlResponse(adminLoginHtml('/', '请求来源校验失败，请从管理页重新登录。', true), 403);
	}
	const ip = request.headers.get('CF-Connecting-IP') || 'unknown';
	const now = Date.now();
	const failed = await adminReadFailureState(env, ip, now);
	if (failed && failed.lockUntil > now) {
		const retryAfter = Math.max(1, Math.ceil((failed.lockUntil - now) / 1000));
		return adminAuthHtmlResponse(adminLoginHtml('/', '尝试次数过多，请稍后再试。', true), 429, { 'Retry-After': String(retryAfter) });
	}
	if (!(await adminPasswordAvailable(env))) {
		return adminAuthHtmlResponse(adminLoginHtml('/', '', false), 503);
	}
	let password = '';
	try {
		const body = await request.text();
		password = new URLSearchParams(body).get('password') || '';
	} catch (_) {}
	if (!password || !(await adminVerifyPassword(env, password))) {
		const baseCount = failed && failed.expiresAt > now ? failed.count : 0;
		const count = baseCount + 1;
		const lockUntil = count >= ADMIN_MAX_FAILS ? now + 60 * 1000 : 0;
		await adminWriteFailureState(env, ip, { count, expiresAt: now + ADMIN_FAIL_WINDOW_MS, lockUntil });
		return adminAuthHtmlResponse(adminLoginHtml('/', '密码错误，请重试。', true), 401);
	}
	await adminClearFailureState(env, ip);
	const exp = Math.floor(Date.now() / 1000) + ADMIN_SESSION_TTL;
	const session = await adminSessionToken(env, exp);
	return new Response(null, {
		status: 302,
		headers: {
			...adminSecurityHeaders('text/plain; charset=utf-8'),
			'Location': '/',
			'Set-Cookie': `${ADMIN_COOKIE_NAME}=${session}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=${ADMIN_SESSION_TTL}`
		}
	});
}

export default {
	async fetch(request, env) {
		const userAgentHeader = request.headers.get('User-Agent');
		const userAgent = userAgentHeader ? userAgentHeader.toLowerCase() : "null";
		const url = new URL(request.url);

		// 请求级主数据（mainData/linkUrls）与 relay 配置均在 fetch 内局部持有；以下环境派生字段仅与会话无关的常量配置兼容
		const rawMytoken = String(env.TOKEN || '').trim();
		const hasValidSubToken = isValidSubToken(rawMytoken);
		mytoken = hasValidSubToken ? rawMytoken : '';
		BotToken = env.TGTOKEN || '';
		ChatID = env.TGID || '';
		// 默认关闭通知；仅显式 TG=1 才允许发送脱敏的运维事件
		TG = Number(env.TG) === 1 ? 1 : 0;
		TG_IP_LOOKUP = String(env.TG_IP_LOOKUP || '').toLowerCase() === 'true';
		FileName = await resolveSubDisplayName(env, url);
		SUBUpdateTime = env.SUBUPTIME || 6;
		subConfig = env.SUBCONFIG || 'config/ACL4SSR_Online_MultiCountry.ini';
		subProtocol = 'https';
		subConverter = '';
		const relay = getRelayConfig(env);
		const rawSubApi = String(env.SUBAPI || '').trim();
		if (rawSubApi.includes("http://")) {
			subConverter = rawSubApi.split("//")[1] || '';
			subProtocol = 'http';
		} else {
			subConverter = rawSubApi.split("//")[1] || rawSubApi;
		}
		total = Number(env.TOTAL) > 0 ? Number(env.TOTAL) : 99;

		if (url.pathname === '/__assets/qrcode.min.js') {
			return new Response(decodeBase64ToText(QRCODE_LIB_B64) || '', {
				headers: {
					'Content-Type': 'application/javascript; charset=utf-8',
					'Cache-Control': 'public, max-age=31536000, immutable',
					'X-Content-Type-Options': 'nosniff',
					'Referrer-Policy': 'no-referrer'
				}
			});
		}

		// 所有管理接口统一先校验管理会话与同源来源；订阅 Token 绝不作为管理权限凭据。
		const isAdminApi = url.pathname === '/__regions' || url.pathname === '/__diag' || url.pathname === '/__custom-config' || url.pathname === '/__sub-name' || url.pathname === '/__auth/password';
		if (isAdminApi) {
			if (request.method !== 'GET' && request.method !== 'HEAD' && !adminSameOrigin(request, url)) {
				return new Response(JSON.stringify({ ok: false, error: '请求来源校验失败' }), {
					status: 403,
					headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff', 'Referrer-Policy': 'no-referrer' }
				});
			}
			if (!(await adminVerifySession(request, env))) {
				return new Response(JSON.stringify({ ok: false, error: '未登录或登录已过期' }), {
					status: 401,
					headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff', 'Referrer-Policy': 'no-referrer' }
				});
			}
		}
		if (url.pathname === '/__regions') return await handleRegions(request, env, relay);
		if (url.pathname === '/__diag') return await handleDiagnostics(env, relay);
		if (url.pathname === '/__custom-config') return await handleCustomFullConfig(request, env);
		if (url.pathname === '/__sub-name') return await handleSubName(request, env);
		if (url.pathname === '/__auth/password') return await adminHandlePasswordChange(request, env);
		if (url.pathname === '/__auth/login' || url.pathname === '/__auth/logout') {
			return await adminHandleAuth(request, env, url);
		}
		const token = url.searchParams.get('token');

		const currentDate = new Date();
		currentDate.setHours(0, 0, 0, 0);
		const timeTemp = Math.ceil(currentDate.getTime() / 1000);
		const fakeToken = hasValidSubToken ? await MD5MD5(`${mytoken}${timeTemp}`) : '';
		guestToken = env.GUESTTOKEN || env.GUEST || '';
		if (!guestToken && hasValidSubToken) guestToken = await MD5MD5(mytoken);
		const 访客订阅 = hasValidSubToken ? guestToken : '';
		//console.log(`${fakeUserID}\n${fakeHostName}`); // 打印fakeID

		let UD = Math.floor(((timestamp - Date.now()) / timestamp * total * 1099511627776) / 2);
		let expire = Math.floor(timestamp / 1000);

		const isBrowser = userAgent.includes('mozilla');
		const isAdminPage = isBrowser && !url.search && url.pathname === '/';
		if (isAdminPage) {
			if (!(await adminVerifySession(request, env))) {
				if (request.method !== 'GET' && request.method !== 'HEAD') {
					return new Response('未登录或登录已过期', { status: 401, headers: adminSecurityHeaders('text/plain; charset=utf-8') });
				}
				return adminAuthHtmlResponse(adminLoginHtml('/', '', await adminPasswordAvailable(env)), 200);
			}
			if (!env.KV) {
				return adminAuthHtmlResponse(adminNoKvHtml(), 200);
			}
			await 迁移地址列表(env, 'LINK.txt');
			const kvResp = await KV(request, env, 'LINK.txt', 访客订阅);
			const kvHeaders = new Headers(kvResp.headers);
			kvHeaders.set('Cache-Control', 'no-store');
			for (const [k, v] of Object.entries(adminSecurityHeaders(kvHeaders.get('Content-Type') || 'text/html; charset=utf-8'))) {
				if (!kvHeaders.has(k)) kvHeaders.set(k, v);
			}
			return new Response(kvResp.body, { status: kvResp.status, headers: kvHeaders });
		}

		if (!hasValidSubToken) {
			return new Response('订阅服务未配置有效的 TOKEN，请管理员在 Cloudflare Pages 环境变量中设置高强度 TOKEN 后再访问订阅。', {
				status: 503,
				headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff', 'Referrer-Policy': 'no-referrer' }
			});
		}
		const tokenMatches = token != null && (adminTimingSafeEqual(token, mytoken) || (fakeToken && adminTimingSafeEqual(token, fakeToken)) || (访客订阅 && adminTimingSafeEqual(token, 访客订阅)));
		const pathTokenMatches = url.pathname === '/' + mytoken || url.pathname === '/' + mytoken + '/';
		if (!tokenMatches && !pathTokenMatches) {
			if (TG == 1 && url.pathname !== "/" && url.pathname !== "/favicon.ico") await sendMessage(`#异常访问 ${FileName}`, request.headers.get('CF-Connecting-IP'), `域名: ${url.hostname}\n入口: ${redactSensitiveText(url.pathname)}`);
			if (env.URL302) return Response.redirect(env.URL302, 302);
			else if (env.URL) return await proxyURL(env.URL, url);
			else return new Response(await nginx(), {
				status: 200,
				headers: {
					'Content-Type': 'text/html; charset=UTF-8',
				},
			});
		} else {
			if (env.KV) {
				await 迁移地址列表(env, 'LINK.txt');
			}
			// 所有订阅源/节点数据都使用请求内局部变量，避免同一 isolate 并发请求互相覆盖
			let mainData = env.KV
				? await env.KV.get('LINK.txt') || env.LINK || ''
				: env.LINK || '';
			let linkUrls = env.LINKSUB ? await ADD(env.LINKSUB) : [];
			let 重新汇总所有链接 = splitMixedLinkItems(await ADD(mainData + '\n' + linkUrls.join('\n')));
			let 自建节点 = "";
			let 订阅链接 = "";
			for (let x of 重新汇总所有链接) {
				const item = x.trim();
				if (!item) continue;
				if (/^https?:\/\//i.test(item)) {
					订阅链接 += item + '\n';
				} else {
					自建节点 += item + '\n';
				}
			}
			mainData = 自建节点;
			linkUrls = await ADD(订阅链接);
			if (env.WARP) {
				for (const w of await ADD(env.WARP)) {
					const item = w.trim();
					if (!item) continue;
					if (/^https?:\/\//i.test(item)) linkUrls.push(item); else mainData += item + '\n';
				}
			}
			linkUrls = [...new Set(linkUrls.map(s => s.trim()).filter(Boolean))];
			await sendMessage(`#获取订阅 ${FileName}`, '', `域名: ${url.hostname}`);
			const isSubConverterRequest = request.headers.get('subconverter-request') || request.headers.get('subconverter-version') || userAgent.includes('subconverter');
			let 订阅格式 = 'base64';
			if (!(userAgent.includes('null') || isSubConverterRequest || userAgent.includes('nekobox') || (userAgent.includes('cf-workers-sub') || userAgent.includes('proxytide')))) {
				if (userAgent.includes('sing-box') || userAgent.includes('singbox')) {
					订阅格式 = 'singbox';
				} else if (userAgent.includes('surge')) {
					订阅格式 = 'surge';
				} else if (userAgent.includes('quantumult')) {
					订阅格式 = 'quanx';
				} else if (userAgent.includes('loon')) {
					订阅格式 = 'loon';
				} else if (userAgent.includes('clash') || userAgent.includes('meta') || userAgent.includes('mihomo')) {
					订阅格式 = 'clash';
				}
			}
			// URL 显式格式参数优先于 User-Agent；PassWall 专用站点仍然强制 Base64
			if (url.searchParams.has('b64') || url.searchParams.has('base64')) {
				订阅格式 = 'base64';
			} else if (url.searchParams.has('clash')) {
				订阅格式 = 'clash';
			} else if (url.searchParams.has('singbox') || url.searchParams.has('sb')) {
				订阅格式 = 'singbox';
			} else if (url.searchParams.has('surge')) {
				订阅格式 = 'surge';
			} else if (url.searchParams.has('quanx')) {
				订阅格式 = 'quanx';
			} else if (url.searchParams.has('loon')) {
				订阅格式 = 'loon';
			}
			// PassWall 专用站点：无论客户端 UA 或 URL 参数如何，都只输出通用 Base64 节点订阅，不返回 Clash 配置
			if (isPassWallMode(env)) {
				订阅格式 = 'base64';
			}

			let subConverterUrl;
			let 订阅转换URL = `${url.origin}/${await MD5MD5(fakeToken)}?token=${fakeToken}`;
			let req_data = mainData;

			const 订阅链接数组 = [...new Set(linkUrls)].filter(item => item?.trim?.()); // 去重
			const regionPref = await readRegionPreference(env);
			const sourceRegionPrefs = await readSourceRegionPreferences(env);
			let 订阅转换URLs = "";
			let sourceResult = { structured: [], uriLines: [], rawUrls: [], diagnostics: [], sourceNodes: 0, perSource: [] };
			if (订阅链接数组.length > 0) {
				sourceResult = await getSUB(订阅链接数组, { globalPref: regionPref, sourcePrefs: sourceRegionPrefs, relay, env });
				订阅转换URLs = sourceResult.rawUrls.join('|');
				if (订阅转换URLs) 订阅转换URL += "|" + 订阅转换URLs;
				if (sourceResult.diagnostics.length > 0) {
					console.log('[订阅源诊断] ' + sourceResult.diagnostics.map(d => `${d.host}: ${d.ok ? `OK ${d.format} ${d.nodeCount}节点${d.via === 'relay' ? '(VPS中转)' : ''}` : `失败 ${d.message}`}`).join('; '));
				}
			}

			const ownUris = extractOwnNodeLines(mainData || req_data);
			let filteredOwnUris = ownUris;
			if (!regionPref.all) {
				filteredOwnUris = ownUris.filter(line => regionPref.selected.has(detectRegion(extractUriNodeName(line))));
			}
			let uriLines = [...filteredOwnUris, ...(sourceResult.uriLines || [])];
			let structuredData = sourceResult.structured || [];
			const uriText = dedupeLines(uriLines).join('\n');
			const dataEntries = [...structuredData];
			if (uriText) dataEntries.push(uriText);

			if (!uriText && dataEntries.length === 0) {
				const failedSources = (sourceResult.diagnostics || []).filter(d => !d.ok);
				const emptyKeptSources = (sourceResult.diagnostics || []).filter(d => d.ok && d.keptNodes === 0);
				const reasons = failedSources.map(d => `${d.host}：${d.message}`).join('；');
				const regionHint = (!regionPref.all || emptyKeptSources.length > 0)
					? '所选地区没有可用节点，请到管理页调整节点地区选择'
					: '';
				if (failedSources.length > 0) {
					const detail = [regionHint, reasons ? `订阅源错误：${reasons}` : ''].filter(Boolean).join('；');
					return new Response(`订阅转换失败：没有可用节点${detail ? `（${detail}）` : ''}`, {
						status: 502,
						headers: { "content-type": "text/plain; charset=utf-8", "cache-control": "no-store" }
					});
				}
				if (regionHint) {
					return new Response(regionHint, {
						status: 502,
						headers: { 'content-type': 'text/plain; charset=utf-8', 'cache-control': 'no-store' }
					});
				}
				return new Response('订阅转换失败：没有可用节点', {
					status: 502,
					headers: { "content-type": "text/plain; charset=utf-8", "cache-control": "no-store" }
				});
			}

			// 构建响应头对象
			const responseHeaders = {
				"content-type": "text/plain; charset=utf-8",
				"cache-control": "no-store",
				"Profile-Update-Interval": `${SUBUpdateTime}`,
				"Profile-web-page-url": request.url.includes('?') ? request.url.split('?')[0] : request.url,
				//"Subscription-Userinfo": `upload=${UD}; download=${UD}; total=${total}; expire=${expire}`,
			};
			if (!userAgent.includes('mozilla')) responseHeaders["Content-Disposition"] = buildSubContentDisposition(FileName, url.hostname);

			let 转换目标 = 订阅格式;
			let 目标附加参数 = {};
			if (订阅格式 == 'clash') {
				转换目标 = 'clash';
			} else if (订阅格式 == 'singbox') {
				转换目标 = 'singbox';
			} else if (订阅格式 == 'surge') {
				转换目标 = 'surge';
				目标附加参数.ver = 4;
			} else if (订阅格式 == 'quanx') {
				转换目标 = 'quanx';
				目标附加参数.udp = true;
			} else if (订阅格式 == 'loon') {
				转换目标 = 'loon';
			}

			const activeSubConfig = await resolveActiveSubConfig(env, subConfig);
			const baseParams = {
				config: activeSubConfig,
				emoji: true,
				list: false,
				tfo: false,
				scv: false,
				fdn: false,
				sort: false,
				new_name: true,
				...目标附加参数,
			};
			const subApiBinding = getSubApiBinding(env);

			// Base64 / 通用节点列表输出：URI 来源直接拼装；Clash YAML/JSON、Sing-box、SIP008 先经内部 SubAPI 统一转成 URI
			if (订阅格式 == 'base64' || token == fakeToken) {
				let outputLines = [...uriLines];
				if (structuredData.length > 0) {
					if (!subApiBinding) {
						return new Response('订阅转换失败：订阅源包含 Clash/Sing-box/SIP008 等格式，需要绑定内部 SUBAPI_SERVICE 才能转换为 Base64', {
							status: 502,
							headers: { "content-type": "text/plain; charset=utf-8", "cache-control": "no-store" }
						});
					}
					const structuredUris = await convertStructuredToUris(env, structuredData, baseParams);
					if (!structuredUris.ok) {
						return new Response(`订阅转换失败（内部 SubAPI HTTP ${structuredUris.status}）：${提取错误信息(structuredUris.text || '')}`, {
							status: 502,
							headers: { "content-type": "text/plain; charset=utf-8", "cache-control": "no-store" }
						});
					}
					outputLines = [...structuredUris.uris, ...outputLines];
					responseHeaders['X-ProxyTide-Converted-Nodes'] = String(structuredUris.uris.length);
					const skippedCount = Array.isArray(structuredUris.skipped) ? structuredUris.skipped.length : 0;
					responseHeaders['X-ProxyTide-Skipped-Nodes'] = String(skippedCount);
					if (skippedCount > 0) responseHeaders['X-ProxyTide-Skipped-Reasons'] = encodeURIComponent([...new Set(structuredUris.skipped)].slice(0, 10).join(','));
				}
				const finalLines = dedupeLines(outputLines);
				const base64Data = utf8ToBase64(finalLines.join('\n') + (finalLines.length ? '\n' : ''));
				return new Response(base64Data, { headers: responseHeaders });
			}

			if (subApiBinding) {
				// 内部转换模式：所有订阅源已在本 Worker 抓取并归一化，不再让引擎二次抓取原始订阅 URL。
				let 内部响应;
				if (转换目标 === 'clash') {
					内部响应 = await callSubApi(env, { target: 'clash', ...baseParams, data: dataEntries });
				} else if (dataEntries.length === 1) {
					内部响应 = await callSubApi(env, { target: 转换目标, ...baseParams, data: dataEntries });
				} else {
					// 引擎对非 clash 目标只处理单个 data 输入：先合并为单个 Clash 配置，再转目标格式
					const merged = await callSubApi(env, { target: 'clash', ...baseParams, data: dataEntries });
					if (!merged.ok) 内部响应 = merged;
					else 内部响应 = await callSubApi(env, { target: 转换目标, ...baseParams, data: [merged.text] });
				}
				if (内部响应.ok) {
					let subConverterContent = 内部响应.text;
					if (订阅格式 == 'clash') subConverterContent = sanitizeClashProxyGroupMembers(await clashFix(subConverterContent));
					return new Response(subConverterContent, { headers: responseHeaders });
				}
				// 内部转换失败：默认直接返回明确错误，不把节点数据发往第三方；只有显式设置 SUBAPI_FALLBACK=true 才回退外部 SUBAPI
				if (!isExternalFallbackEnabled(env)) {
					const 错误说明 = 提取错误信息(内部响应.text);
					return new Response(`订阅转换失败（内部 SubAPI HTTP ${内部响应.status}）：${错误说明}`, {
						status: 502,
						headers: { "content-type": "text/plain; charset=utf-8", "cache-control": "no-store" }
					});
				}
				console.log('内部 SubAPI 转换失败，已按 SUBAPI_FALLBACK 配置回退外部 SUBAPI');
			}

			// 没有内部 Service Binding 且未显式开启外部回退时，直接报错，不把节点数据发往第三方
			if (!(subConverter && isExternalFallbackEnabled(env))) {
				return new Response('订阅转换失败：未绑定内部 SUBAPI_SERVICE，且未启用外部 SUBAPI 回退', {
					status: 502,
					headers: { "content-type": "text/plain; charset=utf-8", "cache-control": "no-store" }
				});
			}
			const fallbackBase64Data = utf8ToBase64(dedupeLines(uriLines).join('\n') + (uriLines.length ? '\n' : ''));
			// 兼容 / 显式回退模式：仅当配置了外部 SUBAPI 且设置 SUBAPI_FALLBACK=true 时使用
			if (订阅格式 == 'clash') {
				subConverterUrl = `${subProtocol}://${subConverter}/sub?target=clash&url=${encodeURIComponent(订阅转换URL)}&insert=false&config=${encodeURIComponent(activeSubConfig)}&emoji=true&list=false&tfo=false&scv=false&fdn=false&sort=false&new_name=true`;
			} else if (订阅格式 == 'singbox') {
				subConverterUrl = `${subProtocol}://${subConverter}/sub?target=singbox&url=${encodeURIComponent(订阅转换URL)}&insert=false&config=${encodeURIComponent(activeSubConfig)}&emoji=true&list=false&tfo=false&scv=false&fdn=false&sort=false&new_name=true`;
			} else if (订阅格式 == 'surge') {
				subConverterUrl = `${subProtocol}://${subConverter}/sub?target=surge&ver=4&url=${encodeURIComponent(订阅转换URL)}&insert=false&config=${encodeURIComponent(activeSubConfig)}&emoji=true&list=false&tfo=false&scv=false&fdn=false&sort=false&new_name=true`;
			} else if (订阅格式 == 'quanx') {
				subConverterUrl = `${subProtocol}://${subConverter}/sub?target=quanx&url=${encodeURIComponent(订阅转换URL)}&insert=false&config=${encodeURIComponent(activeSubConfig)}&emoji=true&list=false&tfo=false&scv=false&fdn=false&sort=false&udp=true`;
			} else if (订阅格式 == 'loon') {
				subConverterUrl = `${subProtocol}://${subConverter}/sub?target=loon&url=${encodeURIComponent(订阅转换URL)}&insert=false&config=${encodeURIComponent(activeSubConfig)}&emoji=true&list=false&tfo=false&scv=false&fdn=false&sort=false`;
			}
			try {
				const subConverterResponse = await fetch(subConverterUrl, { headers: { 'User-Agent': userAgentHeader } });//订阅转换
				if (!subConverterResponse.ok) {
					if (订阅格式 === 'base64') return new Response(fallbackBase64Data, { headers: responseHeaders });
					return new Response(`订阅转换失败（外部 SubAPI HTTP ${subConverterResponse.status}），已拒绝返回与请求格式不匹配的 Base64 内容`, {
						status: 502,
						headers: { 'content-type': 'text/plain; charset=utf-8', 'cache-control': 'no-store' }
					});
				}
				let subConverterContent = await subConverterResponse.text();
				if (订阅格式 == 'clash') subConverterContent = sanitizeClashProxyGroupMembers(await clashFix(subConverterContent));
				return new Response(subConverterContent, { headers: responseHeaders });
			} catch (error) {
				if (订阅格式 === 'base64') return new Response(fallbackBase64Data, { headers: responseHeaders });
				return new Response('订阅转换失败（外部 SubAPI 请求异常），已拒绝返回与请求格式不匹配的 Base64 内容', {
					status: 502,
					headers: { 'content-type': 'text/plain; charset=utf-8', 'cache-control': 'no-store' }
				});
			}
		}
	}
};

// ===================== Personal SubAPI 集成辅助函数 =====================

// 读取当前请求的 VPS 中转配置（不保存在模块级可变变量中，避免并发请求互相覆盖）
function getRelayConfig(env) {
	return {
		url: String((env && env.RELAY_URL) || '').trim(),
		secret: String((env && env.RELAY_SECRET) || '').trim(),
	};
}

// 读取 Pages 的 Service Binding（推荐绑定名 SUBAPI_SERVICE，兼容 SUBAPI_BINDING）
function getSubApiBinding(env) {
	return (env && (env.SUBAPI_SERVICE || env.SUBAPI_BINDING)) || null;
}

// 是否显式允许在内部转换失败后回退到外部 SUBAPI（默认关闭，避免节点数据流向第三方）
function isExternalFallbackEnabled(env) {
	const v = String((env && env.SUBAPI_FALLBACK) || '').toLowerCase();
	return v === 'true' || v === '1' || v === 'on' || v === 'yes';
}

// 是否为 OpenWrt PassWall 专用聚合站点：只输出通用 Base64 节点订阅（PassWall 不支持 Clash YAML 策略组/规则）
function isPassWallMode(env) {
	const mode = String((env && (env.PASSWALL_MODE || env.SUB_FORMAT || '')) || '').trim().toLowerCase();
	return mode === 'true' || mode === '1' || mode === 'on' || mode === 'yes' || mode === 'passwall' || mode === 'base64';
}

// 从 SubAPI 响应中提取可读错误信息
function 提取错误信息(text) {
	if (!text) return '转换服务未返回内容';
	try {
		const j = JSON.parse(text);
		if (j && j.error) return String(j.error);
	} catch (e) {}
	return String(text).replace(/\s+/g, ' ').slice(0, 300);
}

// 通过 Service Binding 调用 Personal SubAPI：POST JSON，携带 X-SubAPI-Key（env.SUBAPI_KEY 需与 Worker 的 SUBAPI_KEY 一致）
async function callSubApi(env, payload) {
	const binding = getSubApiBinding(env);
	if (!binding) return { ok: false, status: 0, text: JSON.stringify({ error: '未绑定 SUBAPI_SERVICE' }) };
	const headers = { 'content-type': 'application/json' };
	if (env.SUBAPI_KEY) headers['x-subapi-key'] = env.SUBAPI_KEY;
	try {
		const resp = await binding.fetch('https://personal-subapi.internal/sub', {
			method: 'POST',
			headers,
			body: JSON.stringify(payload),
		});
		const text = await resp.text();
		return { ok: resp.ok, status: resp.status, text };
	} catch (error) {
		return { ok: false, status: 502, text: JSON.stringify({ error: '调用内部 SubAPI 异常: ' + (error && error.message ? error.message : error) }) };
	}
}


async function ADD(envadd) {
	var addtext = envadd.replace(/[	"'|\r\n]+/g, '\n').replace(/\n+/g, '\n');	// 替换为换行
	//console.log(addtext);
	if (addtext.charAt(0) == '\n') addtext = addtext.slice(1);
	if (addtext.charAt(addtext.length - 1) == '\n') addtext = addtext.slice(0, addtext.length - 1);
	const add = addtext.split('\n');
	//console.log(add);
	return add;
}

async function nginx() {
	const text = `
	<!DOCTYPE html>
	<html>
	<head>
	<title>Welcome to nginx!</title>
	<style>
		body {
			width: 35em;
			margin: 0 auto;
			font-family: Tahoma, Verdana, Arial, sans-serif;
		}
	</style>
	</head>
	<body>
	<h1>Welcome to nginx!</h1>
	<p>If you see this page, the nginx web server is successfully installed and
	working. Further configuration is required.</p>
	
	<p>For online documentation and support please refer to
	<a href="http://nginx.org/">nginx.org</a>.<br/>
	Commercial support is available at
	<a href="http://nginx.com/">nginx.com</a>.</p>
	
	<p><em>Thank you for using nginx.</em></p>
	</body>
	</html>
	`
	return text;
}

function redactSensitiveText(value) {
	return String(value == null ? '' : value)
		.replace(/([?&](?:token|key|secret|password|pass|auth)=)[^&\s]+/gi, '$1[redacted]')
		.replace(/https?:\/\/[^\s<>]+/gi, '[url]')
		.replace(/\/[A-Za-z0-9_-]{12,}(?=[?/\s<>]|$)/g, '/[redacted]')
		.slice(0, 800);
}

async function sendMessage(type, ip, add_data = "") {
	// 默认完全不发送；仅管理员显式开启 TG=1 且提供机器人配置时发送脱敏运维事件。
	// 不调用第三方 IP 查询服务，不写入订阅 Token、订阅链接或节点凭据。
	if (TG !== 1 || !BotToken || !ChatID) return;
	const safeType = redactSensitiveText(type);
	const safeData = redactSensitiveText(add_data).replace(/</g, '&lt;').replace(/>/g, '&gt;');
	const msg = `${safeType}\n${safeData}`;
	const url = "https://api.telegram.org/bot" + encodeURIComponent(BotToken) + "/sendMessage?chat_id=" + encodeURIComponent(ChatID) + "&parse_mode=HTML&text=" + encodeURIComponent(msg);
	try {
		return await fetch(url, {
			method: 'get',
			headers: { 'Accept': 'application/json' }
		});
	} catch (_) {}
}

function base64Decode(str) {
	const bytes = new Uint8Array(atob(str).split('').map(c => c.charCodeAt(0)));
	const decoder = new TextDecoder('utf-8');
	return decoder.decode(bytes);
}

async function MD5MD5(text) {
	const encoder = new TextEncoder();

	const firstPass = await crypto.subtle.digest('MD5', encoder.encode(text));
	const firstPassArray = Array.from(new Uint8Array(firstPass));
	const firstHex = firstPassArray.map(b => b.toString(16).padStart(2, '0')).join('');

	const secondPass = await crypto.subtle.digest('MD5', encoder.encode(firstHex.slice(7, 27)));
	const secondPassArray = Array.from(new Uint8Array(secondPass));
	const secondHex = secondPassArray.map(b => b.toString(16).padStart(2, '0')).join('');

	return secondHex.toLowerCase();
}

function clashFix(content) {
	if (content.includes('wireguard') && !content.includes('remote-dns-resolve')) {
		let lines;
		if (content.includes('\r\n')) {
			lines = content.split('\r\n');
		} else {
			lines = content.split('\n');
		}

		let result = "";
		for (let line of lines) {
			if (line.includes('type: wireguard')) {
				const 备改内容 = `, mtu: 1280, udp: true`;
				const 正确内容 = `, mtu: 1280, remote-dns-resolve: true, udp: true`;
				result += line.replace(new RegExp(备改内容, 'g'), 正确内容) + '\n';
			} else {
				result += line + '\n';
			}
		}

		content = result;
	}
	content = applyHysteria2PortHoppingToClashYaml(content);
	return content;
}

// FlClash 0.9.7 等严格客户端会拒绝策略组引用不存在的节点。
// 转换引擎偶发把无效/被丢弃的节点留在策略组成员里，输出前统一清理这些悬空引用。
function sanitizeClashProxyGroupMembers(yamlText) {
	const src = String(yamlText || '');
	if (!src || !/(^|\n)proxy-groups\s*:/.test(src)) return src;
	const eol = src.includes('\r\n') ? '\r\n' : '\n';
	const lines = src.split(/\r?\n/);
	const groupNames = new Set();
	let gStart = -1;
	let gEnd = lines.length;
	for (let i = 0; i < lines.length; i++) {
		if (/^proxy-groups\s*:/.test(lines[i])) { gStart = i; break; }
	}
	if (gStart < 0) return src;
	for (let i = gStart + 1; i < lines.length; i++) {
		const ln = lines[i];
		if (ln && /^\S/.test(ln) && !/^-\s/.test(ln) && !ln.startsWith('#')) { gEnd = i; break; }
	}
	for (let i = gStart + 1; i < gEnd; i++) {
		const m = lines[i].match(/^-\s+name\s*:\s*(.+)$/);
		if (m) {
			const nm = unquoteYamlScalar(m[1]);
			if (nm) groupNames.add(nm);
		}
	}
	const proxyNames = new Set();
	const parsed = extractClashProxyEntries(src);
	for (const e of parsed.entries) {
		if (e.name) proxyNames.add(e.name);
	}
	const builtins = new Set(['DIRECT', 'REJECT', 'REJECT-DROP', 'REJECT-TINYGIF', 'PASS', 'COMPATIBLE', 'GLOBAL']);
	const allowed = new Set([...proxyNames, ...groupNames, ...builtins]);
	const out = [];
	let removed = 0;
	let inMembers = false;
	let memberCount = 0;
	let proxiesKeyIndex = -1;
	const closeGroup = () => {
		if (memberCount === 0 && proxiesKeyIndex >= 0) {
			out.splice(proxiesKeyIndex + 1, 0, '  - DIRECT');
		}
	};
	for (let i = 0; i < lines.length; i++) {
		const ln = lines[i];
		if (i > gStart && i < gEnd) {
			const gm = ln.match(/^-\s+name\s*:\s*(.+)$/);
			if (gm) {
				closeGroup();
				inMembers = false;
				memberCount = 0;
				proxiesKeyIndex = -1;
				out.push(ln);
				continue;
			}
			if (/^\s+proxies\s*:\s*$/.test(ln)) {
				inMembers = true;
				proxiesKeyIndex = out.length;
				out.push(ln);
				continue;
			}
			if (inMembers) {
				const mm = ln.match(/^\s+-\s*(.*)$/);
				if (mm) {
					const nm = unquoteYamlScalar(mm[1].trim());
					if (nm && allowed.has(nm)) {
						out.push(ln);
						memberCount++;
					} else {
						removed++;
					}
					continue;
				}
				if (/^\s+\S/.test(ln)) inMembers = false;
			}
		}
		out.push(ln);
	}
	closeGroup();
	if (removed > 0) {
		console.log(`[订阅转换] 已清理 ${removed} 个不存在的策略组成员引用`);
		return out.join(eol);
	}
	return src;
}

// Web 2 自建 Hysteria2 节点默认启用端口跳跃（34000-35000）
function hysteria2PortHoppingForNode(name) {
	const s = String(name || '').trim();
	if (/^web\s*[-_ ]?2(?![0-9])/i.test(s)) return '34000-35000';
	return '';
}

function addPortsFieldToHysteria2Entry(entryLines, ports) {
	const lines = Array.isArray(entryLines) ? entryLines.slice() : [];
	if (!lines.length) return lines;
	const first = lines[0] || '';
	if (/^\s*-\s*\{/.test(first)) {
		const m = first.match(/^(\s*-\s*)(\{.*\})\s*$/);
		if (m) {
			try {
				const obj = JSON.parse(m[2]);
				if (obj && String(obj.type || '').toLowerCase() === 'hysteria2' && !obj.ports) {
					obj.ports = ports;
					return [m[1] + JSON.stringify(obj)];
				}
			} catch (_) {}
		}
		return lines;
	}
	const text = lines.join('\n');
	if (!/(^|\n)\s*(?:-\s*)?type\s*:\s*["']?hysteria2["']?\s*(?:\n|$)/i.test(text)) return lines;
	if (/(^|\n)\s*(?:-\s*)?ports\s*:/i.test(text)) return lines;
	let targetIdx = -1;
	let indent = '';
	for (let i = 0; i < lines.length; i++) {
		const m = lines[i].match(/^(\s*)(?:-\s+)?port\s*:\s*\S+/);
		if (m) {
			targetIdx = i;
			indent = m[1] + (/^\s*-\s+/.test(lines[i]) ? '  ' : '');
			break;
		}
	}
	if (targetIdx < 0) {
		for (let i = 0; i < lines.length; i++) {
			const m = lines[i].match(/^(\s*)(?:-\s+)?type\s*:\s*["']?hysteria2["']?/i);
			if (m) {
				targetIdx = i;
				indent = m[1] + (/^\s*-\s+/.test(lines[i]) ? '  ' : '');
				break;
			}
		}
	}
	if (targetIdx < 0) return lines;
	lines.splice(targetIdx + 1, 0, `${indent}ports: "${ports}"`);
	return lines;
}

function applyHysteria2PortHoppingToClashYaml(content) {
	const src = String(content || '');
	if (!src || !/hysteria2/i.test(src)) return src;
	const parsed = extractClashProxyEntries(src);
	if (!parsed.entries.length) return src;
	const eol = src.includes('\r\n') ? '\r\n' : '\n';
	const lines = src.split(/\r?\n/);
	const out = [];
	for (let i = 0; i < parsed.start; i++) out.push(lines[i]);
	for (const entry of parsed.entries) {
		const ports = hysteria2PortHoppingForNode(entry.name);
		if (ports) out.push(...addPortsFieldToHysteria2Entry(entry.lines, ports));
		else out.push(...entry.lines);
	}
	for (let i = parsed.end; i < lines.length; i++) out.push(lines[i]);
	return out.join(eol);
}

async function proxyURL(proxyURL, url) {
	const URLs = await ADD(proxyURL);
	const fullURL = URLs[Math.floor(Math.random() * URLs.length)];

	// 解析目标 URL
	let parsedURL = new URL(fullURL);
	// 提取并可能修改 URL 组件
	let URLProtocol = parsedURL.protocol.slice(0, -1) || 'https';
	let URLHostname = parsedURL.hostname;
	let URLPathname = parsedURL.pathname;
	let URLSearch = parsedURL.search;

	// 处理 pathname
	if (URLPathname.charAt(URLPathname.length - 1) == '/') {
		URLPathname = URLPathname.slice(0, -1);
	}
	URLPathname += url.pathname;

	// 构建新的 URL
	let newURL = `${URLProtocol}://${URLHostname}${URLPathname}${URLSearch}`;

	// 反向代理请求
	let response = await fetch(newURL);

	// 创建新的响应
	let newResponse = new Response(response.body, {
		status: response.status,
		statusText: response.statusText,
		headers: response.headers
	});

	// 添加自定义头部，包含 URL 信息
	//newResponse.headers.set('X-Proxied-By', 'Cloudflare Worker');
	//newResponse.headers.set('X-Original-URL', fullURL);
	newResponse.headers.set('X-New-URL', newURL);

	return newResponse;
}

const MAX_SUB_BYTES = 2 * 1024 * 1024;
const SUB_FETCH_TIMEOUT_MS = 12000;
const RELAY_FETCH_TIMEOUT_MS = 18000;
const SUB_FETCH_PROFILES = [
	{
		label: 'Clash Verge Rev v2.6.0',
		headers: {
			'User-Agent': 'clash-verge/v2.6.0',
			'Accept': '*/*',
			'Accept-Language': 'zh-CN,zh;q=0.9,en;q=0.8',
			'Cache-Control': 'no-cache',
			'Pragma': 'no-cache',
		},
	},
	{
		label: 'v2rayN 7.25.6',
		headers: {
			'User-Agent': 'v2rayN/7.25.6',
			'Accept': '*/*',
			'Accept-Language': 'zh-CN,zh;q=0.9,en;q=0.8',
			'Cache-Control': 'no-cache',
			'Pragma': 'no-cache',
		},
	},
];
const NODE_URI_RE = /^(?:vless|vmess|trojan|ssr?|hysteria2?|hy2|tuic|anytls):\/\//i;

function utf8ToBase64(str) {
	const bytes = new TextEncoder().encode(String(str ?? ''));
	const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
	let binary = '';
	for (let i = 0; i < bytes.length; i += 0x8000) {
		binary += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000));
	}
	return btoa(binary);
}

function dedupeLines(lines) {
	const seen = new Set();
	const out = [];
	for (const raw of (lines || [])) {
		const line = String(raw ?? '').trim();
		if (!line || seen.has(line)) continue;
		seen.add(line);
		out.push(line);
	}
	return out;
}

function extractNodeUris(text) {
	const out = [];
	const lines = String(text || '').replace(/^\uFEFF/, '').split(/\r?\n+/);
	for (const raw of lines) {
		const line = raw.trim();
		if (!line) continue;
		if (NODE_URI_RE.test(line)) {
			out.push(line);
			continue;
		}
		// 兼容同一行用空格隔开的多个节点链接
		if (line.includes('://') && line.includes(' ') && /\s+(?:vless|vmess|trojan|ssr?|hysteria2?|hy2|tuic|anytls):\/\//i.test(line)) {
			for (const part of line.split(/\s+/)) {
				if (NODE_URI_RE.test(part.trim())) out.push(part.trim());
			}
		}
	}
	return out;
}

function extractOwnNodeLines(text) {
	const out = [];
	for (const raw of String(text || '').replace(/^\uFEFF/, '').split(/\r?\n+/)) {
		const line = raw.trim();
		if (!line || /^https?:\/\//i.test(line) || /^(?:#|\/\/)/.test(line)) continue;
		out.push(line);
	}
	return out;
}

function splitMixedLinkItems(items) {
	const out = [];
	for (const raw of items || []) {
		const line = String(raw || '').trim();
		if (!line) continue;
		if (/\s/.test(line) && (line.match(/:\/\//g) || []).length > 1) {
			const pieces = line.split(/\s+/).filter(Boolean);
			const nodes = [];
			for (const p of pieces) {
				if (/^(?:https?:\/\/|vless:\/\/|vmess:\/\/|trojan:\/\/|ssr?:\/\/|hysteria2?:\/\/|hy2:\/\/|tuic:\/\/|anytls:\/\/)/i.test(p)) nodes.push(p);
				else if (nodes.length) nodes[nodes.length - 1] += ' ' + p;
			}
			if (nodes.length > 1) { out.push(...nodes); continue; }
			const split = line.split(/\s+(?=(?:https?:\/\/|vless:\/\/|vmess:\/\/|trojan:\/\/|ssr?:\/\/|hysteria2?:\/\/|hy2:\/\/|tuic:\/\/|anytls:\/\/))/i).map(x => x.trim()).filter(Boolean);
			if (split.length > 1) { out.push(...split); continue; }
		}
		out.push(line);
	}
	return out;
}
const REGION_KV_KEY = 'REGIONS.txt';
const SOURCE_REGION_KV_KEY = 'SOURCE_REGIONS.txt';
const MULTI_PART_TLDS = new Set([
	'com.cn', 'net.cn', 'org.cn', 'gov.cn', 'edu.cn', 'com.hk', 'com.tw', 'co.jp', 'co.uk',
	'com.au', 'com.sg', 'com.my', 'co.kr', 'com.br', 'com.tr', 'com.mx', 'com.ar', 'co.nz',
	'co.za', 'com.ua', 'com.ru', 'co.id', 'com.vn', 'com.ph', 'co.th', 'com.pk', 'com.bd',
	'com.eg', 'com.ng', 'com.sa', 'com.qa', 'co.il', 'co.in', 'com.kh', 'com.mm', 'com.la'
]);

function sourceDomainInfo(rawUrl) {
	let host = '';
	try {
		host = new URL(String(rawUrl || '')).hostname.toLowerCase().replace(/^www\./, '');
	} catch (_) {}
	if (!host) return { host: '', key: 'unknown', defaultAlias: 'unknown' };
	if (/^\d{1,3}(\.\d{1,3}){3}$/.test(host) || host.includes(':')) {
		return { host, key: host, defaultAlias: host };
	}
	const parts = host.split('.').filter(Boolean);
	if (parts.length <= 1) return { host, key: host, defaultAlias: host };
	const tail2 = parts.slice(-2).join('.');
	const suffixLen = parts.length >= 3 && MULTI_PART_TLDS.has(tail2) ? 2 : 1;
	const registrable = parts.slice(-(suffixLen + 1)).join('.');
	const label = parts[parts.length - suffixLen - 1] || registrable;
	return { host, key: registrable, defaultAlias: label };
}

function sourceKeyFromUrl(rawUrl) {
	return sourceDomainInfo(rawUrl).key || 'unknown';
}

function normalizeRegionCodes(arr) {
	return [...new Set((Array.isArray(arr) ? arr : []).map(x => String(x || '').trim().toUpperCase()).filter(x => /^[A-Z]{2}$/.test(x)))];
}

async function readSourceRegionStore(env) {
	let raw = '';
	if (env && env.KV) {
		try { raw = await env.KV.get(SOURCE_REGION_KV_KEY) || ''; } catch (_) {}
	}
	let obj = null;
	try { obj = raw ? JSON.parse(raw) : null; } catch (_) {}
	const src = obj && typeof obj === 'object' && obj.sources && typeof obj.sources === 'object' ? obj.sources : {};
	const sources = {};
	for (const [key, val] of Object.entries(src)) {
		if (!val || typeof val !== 'object') continue;
		const k = String(key || '').trim().toLowerCase();
		if (!k) continue;
		const alias = String(val.alias || '').replace(/[\r\n\t]/g, ' ').trim().slice(0, 60);
		const all = val.all === true || val.allSelected === true;
		const selected = normalizeRegionCodes(val.selected);
		if (!all && !selected.length) continue;
		sources[k] = alias ? { alias, all, selected: all ? [] : selected } : { all, selected: all ? [] : selected };
	}
	return { sources };
}

async function readSourceRegionPreferences(env) {
	const store = await readSourceRegionStore(env);
	const prefs = {};
	for (const [key, val] of Object.entries(store.sources || {})) {
		if (val.all) prefs[key] = { alias: val.alias || '', all: true, selected: null, selectedList: [] };
		else prefs[key] = { alias: val.alias || '', all: false, selected: new Set(val.selected || []), selectedList: val.selected || [] };
	}
	return prefs;
}
const REGION_LABELS = {
	HK: '香港', MO: '澳门', TW: '台湾', JP: '日本', KR: '韩国', SG: '新加坡',
	US: '美国', CA: '加拿大', GB: '英国', DE: '德国', FR: '法国', NL: '荷兰',
	CH: '瑞士', SE: '瑞典', FI: '芬兰', NO: '挪威', DK: '丹麦', IE: '爱尔兰',
	AT: '奥地利', BE: '比利时', IT: '意大利', ES: '西班牙', PT: '葡萄牙',
	PL: '波兰', CZ: '捷克', HU: '匈牙利', RO: '罗马尼亚', RU: '俄罗斯',
	UA: '乌克兰', TR: '土耳其', AE: '阿联酋', IL: '以色列', SA: '沙特',
	QA: '卡塔尔', IN: '印度', PK: '巴基斯坦', BD: '孟加拉', LK: '斯里兰卡',
	TH: '泰国', VN: '越南', MY: '马来西亚', ID: '印尼', PH: '菲律宾',
	MM: '缅甸', KH: '柬埔寨', LA: '老挝', AU: '澳大利亚', NZ: '新西兰',
	BR: '巴西', MX: '墨西哥', AR: '阿根廷', CL: '智利', ZA: '南非',
	EG: '埃及', NG: '尼日利亚', KZ: '哈萨克斯坦', CN: '中国',
	EU: '欧洲(其他)', ZZ: '未知地区'
};
const REGION_KEYWORDS = [
	['HK', ['香港', 'Hong Kong', 'HongKong', 'HKG', 'HK', '九龙', '新界']],
	['MO', ['澳门', '澳門', 'Macau', 'Macao', 'MO']],
	['TW', ['台湾', '台灣', 'Taiwan', 'Taipei', '台北', '新北', '台中', '高雄', '彰化', 'TW']],
	['JP', ['日本', 'Japan', 'Tokyo', 'Osaka', '东京', '大阪', '名古屋', '埼玉', 'JP', 'JPN']],
	['KR', ['韩国', '韓國', 'South Korea', 'Korea', 'Seoul', '首尔', '首爾', '春川', 'KR', 'KOR']],
	['SG', ['新加坡', '狮城', '獅城', 'Singapore', 'SG', 'SGP']],
	['US', ['美国', '美國', 'United States', 'America', 'USA', 'US', 'Los Angeles', 'San Jose', 'Seattle', 'New York', 'Dallas', 'Chicago', 'Atlanta', 'Miami', 'Silicon Valley', '洛杉矶', '圣何塞', '硅谷', '西雅图', '纽约', '达拉斯', '芝加哥', '亚特兰大', '凤凰城', '迈阿密']],
	['CA', ['加拿大', 'Canada', 'Toronto', 'Vancouver', 'Montreal', '多伦多', '温哥华', '蒙特利尔', 'CA']],
	['GB', ['英国', '英國', 'United Kingdom', 'Britain', 'England', 'London', 'Manchester', 'UK', 'GB', '伦敦', '曼彻斯特']],
	['DE', ['德国', '德國', 'Germany', 'Frankfurt', 'Berlin', 'Munich', 'DE', '法兰克福', '柏林', '慕尼黑']],
	['FR', ['法国', '法國', 'France', 'Paris', 'Marseille', 'FR', '巴黎', '马赛']],
	['NL', ['荷兰', '荷蘭', 'Netherlands', 'Amsterdam', 'NL', '阿姆斯特丹']],
	['CH', ['瑞士', 'Switzerland', 'Zurich', 'CH', '苏黎世']],
	['SE', ['瑞典', 'Sweden', 'Stockholm', '斯德哥尔摩']],
	['FI', ['芬兰', '芬蘭', 'Finland', 'Helsinki', '赫尔辛基']],
	['NO', ['挪威', 'Norway', 'Oslo', '奥斯陆']],
	['DK', ['丹麦', '丹麥', 'Denmark', 'Copenhagen']],
	['IE', ['爱尔兰', '愛爾蘭', 'Ireland', 'Dublin']],
	['AT', ['奥地利', '奧地利', 'Austria', 'Vienna']],
	['BE', ['比利时', '比利時', 'Belgium', 'Brussels']],
	['IT', ['意大利', 'Italy', 'Milan', 'Rome']],
	['ES', ['西班牙', 'Spain', 'Madrid', 'Barcelona']],
	['PT', ['葡萄牙', 'Portugal', 'Lisbon']],
	['PL', ['波兰', '波蘭', 'Poland', 'Warsaw']],
	['CZ', ['捷克', 'Czech', 'Prague']],
	['HU', ['匈牙利', 'Hungary', 'Budapest']],
	['RO', ['罗马尼亚', 'Romania', 'Bucharest']],
	['RU', ['俄罗斯', '俄羅斯', 'Russia', 'Moscow', 'RU', '莫斯科']],
	['UA', ['乌克兰', '烏克蘭', 'Ukraine', 'Kyiv']],
	['TR', ['土耳其', 'Turkey', 'Istanbul', 'TR', '伊斯坦布尔']],
	['AE', ['阿联酋', '阿聯酋', 'United Arab Emirates', 'Dubai', 'AE', '迪拜']],
	['IL', ['以色列', 'Israel', 'Tel Aviv']],
	['SA', ['沙特', 'Saudi', 'Riyadh']],
	['QA', ['卡塔尔', '卡達', 'Qatar', 'Doha']],
	['IN', ['印度', 'India', 'Mumbai', 'Bangalore']],
	['PK', ['巴基斯坦', 'Pakistan']],
	['BD', ['孟加拉', 'Bangladesh']],
	['LK', ['斯里兰卡', 'Sri Lanka']],
	['TH', ['泰国', '泰國', 'Thailand', 'Bangkok', 'TH', '曼谷']],
	['VN', ['越南', 'Vietnam', 'Viet Nam', 'Hanoi', 'VN', '河内']],
	['MY', ['马来西亚', '馬來西亞', 'Malaysia', 'Kuala Lumpur', 'MY', '吉隆坡']],
	['ID', ['印尼', '印度尼西亚', 'Indonesia', 'Jakarta', 'ID', '雅加达']],
	['PH', ['菲律宾', '菲律賓', 'Philippines', 'Manila', 'PH', '马尼拉']],
	['MM', ['缅甸', 'Myanmar', 'Yangon']],
	['KH', ['柬埔寨', '柬埔寨', 'Cambodia', 'Phnom Penh']],
	['LA', ['老挝', 'Laos', 'Vientiane']],
	['AU', ['澳大利亚', '澳洲', 'Australia', 'Sydney', 'Melbourne', 'AU', '悉尼', '墨尔本']],
	['NZ', ['新西兰', '紐西蘭', 'New Zealand', 'Auckland']],
	['BR', ['巴西', 'Brazil', 'Sao Paulo', '圣保罗']],
	['MX', ['墨西哥', 'Mexico']],
	['AR', ['阿根廷', 'Argentina']],
	['CL', ['智利', 'Chile']],
	['ZA', ['南非', 'South Africa']],
	['EG', ['埃及', 'Egypt']],
	['NG', ['尼日利亚', 'Nigeria']],
	['KZ', ['哈萨克斯坦', 'Kazakhstan']],
	['CN', ['中国', '中國', 'China', 'Mainland', '回国', '國內', '国内', '北京', '上海', '广州', '深圳', '杭州', '成都']]
];

function regionFromFlagEmoji(text) {
	const m = String(text || '').match(/[\u{1F1E6}-\u{1F1FF}]{2}/u);
	if (!m) return '';
	const cps = Array.from(m[0]).map(ch => ch.codePointAt(0) - 0x1F1E6);
	if (cps.some(n => n < 0 || n > 25)) return '';
	return String.fromCharCode(65 + cps[0], 65 + cps[1]);
}

function keywordMatchesRegion(nameLower, keyword) {
	const kw = String(keyword || '').toLowerCase().trim();
	if (!kw) return false;
	if (/^[a-z0-9 ]+$/.test(kw)) {
		const escaped = kw.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/\s+/g, '\\s+');
		return new RegExp('(?:^|[^a-z])' + escaped + '(?:[^a-z]|$)').test(nameLower);
	}
	return String(nameLower).includes(kw);
}

function isSelfBuiltUsNodeName(name) {
	return /^web\s*[-_ ]?[12](?![0-9])/i.test(String(name || '').trim());
}

function detectRegion(name) {
	const s = String(name || '');
	if (!s.trim()) return 'ZZ';
	if (isSelfBuiltUsNodeName(s)) return 'US';
	const lower = s.toLowerCase();
	for (const [code, words] of REGION_KEYWORDS) {
		for (const w of words) {
			if (keywordMatchesRegion(lower, w)) return code;
		}
	}
	const flag = regionFromFlagEmoji(s);
	if (flag) return flag === 'UM' ? 'US' : flag;
	return 'ZZ';
}

function extractUriNodeName(line) {
	const s = String(line || '').trim();
	if (!s) return '';
	if (/^vmess:\/\//i.test(s)) {
		const body = s.slice(8).split('#')[0].split('?')[0];
		const decoded = decodeBase64ToText(body);
		if (decoded) {
			try {
				const j = JSON.parse(decoded);
				if (j && j.ps) return String(j.ps);
			} catch (_) {}
		}
	}
	const hash = s.indexOf('#');
	if (hash >= 0) {
		const frag = s.slice(hash + 1);
		try { return decodeURIComponent(frag); } catch (_) { return frag; }
	}
	const q = s.match(/[?&](?:remarks|name)=([^&]+)/i);
	if (q) {
		try { return decodeURIComponent(q[1]); } catch (_) { return q[1]; }
	}
	return '';
}

function unquoteYamlScalar(raw) {
	let s = String(raw ?? '').trim();
	if (!s) return '';
	if (s[0] === '"') {
		const end = s.lastIndexOf('"');
		const inner = end > 0 ? s.slice(0, end + 1) : s;
		try { return JSON.parse(inner); } catch (_) {}
		const m = s.match(/^"((?:[^"\\]|\\.)*)"/);
		if (m) return m[1].replace(/\\"/g, '"').replace(/\\\\/g, '\\');
		return s.replace(/^"|"$/g, '');
	}
	if (s[0] === "'") {
		const m = s.match(/^'((?:[^']|'')*)'/);
		if (m) return m[1].replace(/''/g, "'");
		return s.replace(/^'|'$/g, '');
	}
	const comment = s.indexOf(' #');
	if (comment >= 0) s = s.slice(0, comment).trim();
	return s;
}

function _splitFlowYamlObjects(flowText) {
	// 提取 YAML 流式序列 [{...}, {...}] 中的顶层映射对象，忽略引号内的括号。
	const out = [];
	let depth = 0;
	let inSingle = false;
	let inDouble = false;
	let escape = false;
	let start = -1;
	for (let i = 0; i < flowText.length; i++) {
		const ch = flowText[i];
		if (inDouble) {
			if (escape) escape = false;
			else if (ch === '\\') escape = true;
			else if (ch === '"') inDouble = false;
			continue;
		}
		if (inSingle) {
			if (ch === "'") {
				if (flowText[i + 1] === "'") i++;
				else inSingle = false;
			}
			continue;
		}
		if (ch === '"') { inDouble = true; continue; }
		if (ch === "'") { inSingle = true; continue; }
		if (ch === '{') {
			if (depth === 0) start = i;
			depth++;
		} else if (ch === '}') {
			if (depth > 0) depth--;
			if (depth === 0 && start >= 0) {
				out.push(flowText.slice(start, i + 1));
				start = -1;
			}
		}
	}
	return out;
}

function extractClashProxyEntries(yamlText) {
	const lines = String(yamlText || '').split(/\r?\n/);
	let start = -1;
	let flowPrefix = '';
	for (let i = 0; i < lines.length; i++) {
		const m = lines[i].match(/^proxies\s*:(.*)$/);
		if (m) {
			start = i + 1;
			flowPrefix = m[1].trim();
			break;
		}
	}
	if (start < 0) return { lines, start: -1, end: -1, entries: [] };
	if (flowPrefix && flowPrefix.startsWith('[')) {
		const bracketClosed = (text) => {
			let balance = 0, single = false, dbl = false, esc = false;
			for (const ch of text) {
				if (dbl) { if (esc) esc = false; else if (ch === '\\') esc = true; else if (ch === '"') dbl = false; continue; }
				if (single) { if (ch === "'") single = false; continue; }
				if (ch === '"') dbl = true;
				else if (ch === "'") single = true;
				else if (ch === '[') balance++;
				else if (ch === ']') balance--;
			}
			return balance <= 0 && !single && !dbl;
		};
		let flowText = flowPrefix;
		let flowEnd = start - 1;
		while (flowEnd + 1 < lines.length && !bracketClosed(flowText)) {
			flowEnd++;
			flowText += '\n' + lines[flowEnd];
		}
		const objs = _splitFlowYamlObjects(flowText);
		const entries = objs.map((objText, i) => {
			let name = '';
			const m = objText.match(/[{,]\s*["']?name["']?\s*:\s*("(?:[^"\\]|\\.)*"|'(?:[^']|'')*'|[^,}\n]+)/);
			if (m) name = unquoteYamlScalar(m[1]);
			return {
				name,
				region: detectRegion(name),
				lines: ['  - ' + objText.replace(/\s*\n\s*/g, ' ').trim()],
				from: start - 1,
				to: flowEnd + 1
			};
		});
		return { lines, start, end: flowEnd + 1, entries, flow: true };
	}
	let end = lines.length;
	for (let i = start; i < lines.length; i++) {
		const ln = lines[i];
		if (ln && /^\S/.test(ln) && !ln.trim().startsWith('#') && !/^-\s/.test(ln)) { end = i; break; }
	}
	const starts = [];
	for (let i = start; i < end; i++) {
		const m = lines[i].match(/^(\s*)-(?:\s+|$)/);
		if (m) starts.push({ i, indent: m[1].length });
	}
	if (!starts.length) return { lines, start, end, entries: [] };
	const baseIndent = Math.min(...starts.map(x => x.indent));
	const markers = starts.filter(x => x.indent === baseIndent);
	const entries = [];
	for (let k = 0; k < markers.length; k++) {
		const from = markers[k].i;
		const to = k + 1 < markers.length ? markers[k + 1].i : end;
		const entryLines = lines.slice(from, to);
		let name = '';
		for (const ln of entryLines) {
			const m = ln.match(/^\s*(?:-\s*)?["']?name["']?\s*:\s*(.+?)\s*$/);
			if (m) { name = unquoteYamlScalar(m[1]); break; }
		}
		if (!name && /^\s*-\s*\{/.test(entryLines[0] || '')) {
			const inline = entryLines[0].replace(/^\s*-\s*/, '').trim();
			try {
				const obj = JSON.parse(inline);
				if (obj && obj.name) name = String(obj.name);
			} catch (_) {}
			if (!name) {
				const m = entryLines[0].match(/[{,]\s*["']?name["']?\s*:\s*("(?:[^"\\]|\\.)*"|'(?:[^']|'')*'|[^,}]+)/);
				if (m) name = unquoteYamlScalar(m[1]);
			}
		}
		entries.push({ name, region: detectRegion(name), lines: entryLines, from, to });
	}
	return { lines, start, end, entries };
}

function filterClashYamlByRegions(yamlText, selectedSet) {
	const parsed = extractClashProxyEntries(yamlText);
	if (!parsed.entries.length) return { ok: false, error: 'Clash YAML 中未找到节点' };
	const kept = parsed.entries.filter(e => !selectedSet || selectedSet.has(e.region));
	if (!kept.length) return { ok: true, yaml: '', kept: 0, total: parsed.entries.length };
	const outLines = ['proxies:'];
	for (const e of kept) for (const ln of e.lines) outLines.push(ln);
	return { ok: true, yaml: outLines.join('\n') + '\n', kept: kept.length, total: parsed.entries.length };
}

function filterStructuredEntryByRegions(entry, selectedSet) {
	const s = String(entry || '').trim();
	if (!s) return null;
	if (s.startsWith('{') || s.startsWith('[')) {
		try {
			const obj = JSON.parse(s);
			const arr = Array.isArray(obj) ? obj : (Array.isArray(obj.proxies) ? obj.proxies : null);
			if (arr) {
				const kept = arr.filter(p => {
					const name = p && (p.name || p.ps || p.tag) ? String(p.name || p.ps || p.tag) : '';
					return !selectedSet || selectedSet.has(detectRegion(name));
				});
				if (!kept.length) return null;
				return Array.isArray(obj) ? JSON.stringify(kept) : JSON.stringify({ ...obj, proxies: kept });
			}
		} catch (_) {}
		return entry;
	}
	const parsed = extractClashProxyEntries(s);
	if (parsed.entries.length) {
		const kept = parsed.entries.filter(e => !selectedSet || selectedSet.has(e.region));
		if (!kept.length) return null;
		const out = ['proxies:'];
		for (const e of kept) for (const ln of e.lines) out.push(ln);
		return out.join('\n') + '\n';
	}
	return entry;
}

function extractStructuredNodeNames(entry) {
	const s = String(entry || '').trim();
	if (!s) return [];
	if (s.startsWith('{') || s.startsWith('[')) {
		try {
			const obj = JSON.parse(s);
			if (obj && !Array.isArray(obj) && Array.isArray(obj.outbounds)) {
				return obj.outbounds
					.filter(o => o && typeof o === 'object' && o.tag && !['direct', 'block', 'dns', 'selector', 'urltest'].includes(String(o.type || '')))
					.map(o => String(o.tag));
			}
			const arr = Array.isArray(obj) ? obj : (Array.isArray(obj.proxies) ? obj.proxies : []);
			return arr.map(p => p && (p.name || p.ps || p.tag) ? String(p.name || p.ps || p.tag) : '');
		} catch (_) { return []; }
	}
	return extractClashProxyEntries(s).entries.map(e => e.name);
}
function appendSourceAlias(name, alias) {
	const a = String(alias || '').trim();
	const n = String(name || '').trim();
	if (!a) return n;
	const suffix = ' - ' + a;
	if (!n) return a;
	if (n.endsWith(suffix)) return n;
	return n + suffix;
}

function renameUriNodeWithAlias(line, alias) {
	const s = String(line || '').trim();
	if (!s || !String(alias || '').trim()) return s;
	if (/^vmess:\/\//i.test(s)) {
		const bodyPart = s.slice(8);
		const hashIdx = bodyPart.indexOf('#');
		const beforeHash = hashIdx >= 0 ? bodyPart.slice(0, hashIdx) : bodyPart;
		const frag = hashIdx >= 0 ? bodyPart.slice(hashIdx + 1) : '';
		const decoded = decodeBase64ToText(beforeHash.split('?')[0]);
		if (decoded) {
			try {
				const obj = JSON.parse(decoded);
				if (obj && typeof obj === 'object') {
					obj.ps = appendSourceAlias(obj.ps || '', alias);
					return 'vmess://' + utf8ToBase64(JSON.stringify(obj));
				}
			} catch (_) {}
		}
		if (frag) {
			let oldFrag = frag;
			try { oldFrag = decodeURIComponent(frag); } catch (_) {}
			return s.slice(0, 8 + hashIdx + 1) + encodeURIComponent(appendSourceAlias(oldFrag, alias));
		}
		return s;
	}
	const hash = s.indexOf('#');
	if (hash >= 0) {
		let frag = s.slice(hash + 1);
		try { frag = decodeURIComponent(frag); } catch (_) {}
		return s.slice(0, hash + 1) + encodeURIComponent(appendSourceAlias(frag, alias));
	}
	const q = s.match(/([?&](?:remarks|name)=)([^&]+)/i);
	if (q) {
		let val = q[2];
		try { val = decodeURIComponent(val); } catch (_) {}
		return s.replace(q[0], q[1] + encodeURIComponent(appendSourceAlias(val, alias)));
	}
	return s + '#' + encodeURIComponent(alias);
}

function renameClashYamlProxies(yamlText, alias) {
	const parsed = extractClashProxyEntries(yamlText);
	if (!parsed.entries.length) return yamlText;
	if (parsed.flow) {
		const out = ['proxies:'];
		for (const e of parsed.entries) {
			let ln = e.lines[0];
			const newName = appendSourceAlias(e.name, alias);
			if (newName && newName !== e.name) {
				const replaced = ln.replace(/([{,]\s*["']?name["']?\s*:\s*)("(?:[^"\\]|\\.)*"|'(?:[^']|'')*'|[^,}]*)/, (mm, prefix) => prefix + JSON.stringify(newName));
				if (replaced !== ln) ln = replaced;
			}
			out.push(ln);
		}
		return out.join('\n') + '\n';
	}
	const out = [...parsed.lines];
	for (const e of parsed.entries) {
		const newName = appendSourceAlias(e.name, alias);
		if (!newName || newName === e.name) continue;
		for (let i = e.from; i < e.to; i++) {
			const ln = out[i];
			const m = ln.match(/^(\s*(?:-\s*)?["']?name["']?\s*:\s*)(.*)$/);
			if (m) {
				out[i] = m[1] + JSON.stringify(newName);
				break;
			}
			if (/^\s*-\s*\{/.test(ln)) {
				const replaced = ln.replace(/([{,]\s*["']?name["']?\s*:\s*)("(?:[^"\\]|\\.)*"|'(?:[^']|'')*'|[^,}]*)/, (mm, prefix) => prefix + JSON.stringify(newName));
				if (replaced !== ln) {
					out[i] = replaced;
					break;
				}
			}
		}
	}
	return out.join('\n');
}

function renameStructuredEntryWithAlias(entry, alias) {
	const s = String(entry || '').trim();
	if (!s || !String(alias || '').trim()) return s;
	if (s.startsWith('{') || s.startsWith('[')) {
		try {
			const obj = JSON.parse(s);
			const arr = Array.isArray(obj) ? obj : (Array.isArray(obj.proxies) ? obj.proxies : null);
			if (arr) {
				const renamed = arr.map(p => {
					if (!p || typeof p !== 'object') return p;
					const key = p.name !== undefined ? 'name' : (p.ps !== undefined ? 'ps' : (p.tag !== undefined ? 'tag' : ''));
					if (!key) return p;
					return { ...p, [key]: appendSourceAlias(String(p[key] || ''), alias) };
				});
				return JSON.stringify(Array.isArray(obj) ? renamed : { ...obj, proxies: renamed });
			}
		} catch (_) {}
		return s;
	}
	return renameClashYamlProxies(s, alias);
}

// 订阅源只保留 proxies 节点段，避免源配置自带的 proxy-groups/rules 及旧节点名混入转换引擎
function stripStructuredProxiesOnly(entry) {
	const s = String(entry || '').trim();
	if (!s) return s;
	if (s.startsWith('{') || s.startsWith('[')) {
		try {
			const obj = JSON.parse(s);
			const arr = Array.isArray(obj) ? obj : (Array.isArray(obj.proxies) ? obj.proxies : null);
			if (arr) return JSON.stringify({ proxies: arr });
		} catch (_) {}
		return s;
	}
	const parsed = extractClashProxyEntries(s);
	if (!parsed.entries.length) return s;
	const out = ['proxies:'];
	for (const e of parsed.entries) for (const ln of e.lines) out.push(ln);
	return out.join('\n') + '\n';
}

async function readRegionPreference(env) {
	let raw = '';
	if (env && env.KV) {
		try { raw = await env.KV.get(REGION_KV_KEY) || ''; } catch (_) {}
	}
	const s = String(raw || '').trim();
	if (!s || s === '*' || s.toLowerCase() === 'all') return { all: true, selected: null, selectedList: [] };
	try {
		const val = JSON.parse(s);
		let arr = null;
		if (Array.isArray(val)) arr = val;
		else if (val && val.all === true) return { all: true, selected: null, selectedList: [] };
		else if (val && Array.isArray(val.selected)) arr = val.selected;
		if (arr) {
			const codes = [...new Set(arr.map(x => String(x || '').trim().toUpperCase()).filter(x => /^[A-Z]{2}$/.test(x)))];
			if (codes.length) return { all: false, selected: new Set(codes), selectedList: codes };
		}
	} catch (_) {}
	return { all: true, selected: null, selectedList: [] };
}

// ===================== 自定义 ACL4SSR Online Full 配置 =====================
const CUSTOM_FULL_KV_KEY = 'CUSTOM_FULL_CONFIG.txt';
const CUSTOM_FULL_CUSTOM_GROUPS_KV_KEY = 'CUSTOM_FULL_CUSTOM_GROUPS.txt';
const CUSTOM_FULL_SOURCE_KV_KEY = 'CUSTOM_FULL_SOURCE.txt';
const CUSTOM_FULL_CATALOG_KV_KEY = 'CUSTOM_FULL_CATALOG.txt';
const CUSTOM_FULL_UPSTREAM_URL = 'https://raw.githubusercontent.com/ACL4SSR/ACL4SSR/master/Clash/config/ACL4SSR_Online_Full.ini';
const CUSTOM_FULL_GITHUB_URL = 'https://raw.githubusercontent.com/ACL4SSR/ACL4SSR/master/Clash/Ruleset/Github.list';
const CUSTOM_FULL_GITHUB_GROUP = '🐙 GitHub';
const CUSTOM_FULL_DISNEY_URL = 'https://raw.githubusercontent.com/ACL4SSR/ACL4SSR/master/Clash/Ruleset/DisneyPlus.list';
const CUSTOM_FULL_DISNEY_GROUP = '🎬 Disney+';
const CUSTOM_FULL_DIRECT_GROUP = '🎯 全球直连';
const CUSTOM_FULL_BLOCK_GROUP = '🛑 全球拦截';
const CUSTOM_FULL_CLEAN_GROUP = '🍃 应用净化';
const CUSTOM_FULL_CATCH_ALL_GROUP = '🐟 漏网之鱼';
const CUSTOM_FULL_TAIL_GROUPS = [CUSTOM_FULL_DIRECT_GROUP, CUSTOM_FULL_BLOCK_GROUP, CUSTOM_FULL_CLEAN_GROUP, CUSTOM_FULL_CATCH_ALL_GROUP];
const CUSTOM_FULL_LOCKED_GROUPS = new Set(CUSTOM_FULL_TAIL_GROUPS);
const CUSTOM_FULL_SELECTORS = ['🟥 手动选择 1', '🟦 手动选择 2', '🟩 手动选择 3'];
const CUSTOM_FULL_CUSTOM_RULE_TYPES = ['DOMAIN-KEYWORD', 'DOMAIN-SUFFIX'];
const CUSTOM_FULL_MAX_CUSTOM_GROUPS = 20;
const CUSTOM_FULL_MAX_CUSTOM_RULES = 300;
const CUSTOM_FULL_MAX_CUSTOM_RULES_TOTAL = 1000;
const CUSTOM_FULL_FORBIDDEN_CUSTOM_TOKENS = ['🚀 节点选择', '♻️ 自动选择', '🚀 手动切换', '🛑 广告拦截', '🇭🇰 香港节点', 'url-test'];
const CUSTOM_FULL_LEGACY_GROUPS = new Set(['🚀 节点选择', '♻️ 自动选择', '🚀 手动切换']);
const CUSTOM_FULL_DIRECT_FIRST_GROUPS = new Set([
	'📢 谷歌FCM', 'Ⓜ️ 微软Bing', 'Ⓜ️ 微软云盘', 'Ⓜ️ 微软服务',
	'🍎 苹果服务', '🎮 游戏平台', '🎶 网易音乐', '📺 哔哩哔哩', '🌏 国内媒体'
]);

function cfJsonResponse(data, status = 200) {
	return new Response(JSON.stringify(data), {
		status,
		headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' }
	});
}

function cfNormalizeSource(source) {
	return String(source || '').replace(/^\uFEFF/, '').replace(/\r\n?/g, '\n');
}

function cfParseFullCatalog(source) {
	const text = cfNormalizeSource(source);
	if (!/^\s*\[custom\]\s*$/m.test(text) || !/^\s*custom_proxy_group=/m.test(text)) {
		throw new Error('上游配置不是有效的 ACL4SSR Full INI');
	}
	const rules = [];
	const seen = new Set();
	for (const rawLine of text.split('\n')) {
		const line = rawLine.trim();
		if (!line || line.startsWith(';')) continue;
		const m = line.match(/^ruleset=([^,]+),(.+)$/);
		if (!m) continue;
		const rawGroupInput = m[1].trim();
		const rawGroup = (rawGroupInput === '🛑 广告拦截' || rawGroupInput === '广告拦截') ? CUSTOM_FULL_BLOCK_GROUP : rawGroupInput;
		const value = m[2].trim();
		if (!rawGroup || !value) continue;
		const inline = value.startsWith('[]');
		const key = (inline ? 'inline:' : 'url:') + value;
		if (seen.has(key)) continue;
		seen.add(key);
		const group = CUSTOM_FULL_LEGACY_GROUPS.has(rawGroup) ? CUSTOM_FULL_CATCH_ALL_GROUP : rawGroup;
		let name = value;
		let path = value;
		if (inline) {
			name = value.replace(/^\[\]/, '');
			path = /GEOIP/i.test(value) ? '内联 GeoIP 规则' : '内联终端规则';
		} else {
			try {
				const u = new URL(value);
				name = u.pathname.split('/').pop() || value;
				const marker = '/master/';
				const idx = u.pathname.indexOf(marker);
				path = idx >= 0 ? u.pathname.slice(idx + marker.length) : u.pathname.replace(/^\/+/, '');
			} catch (_) {
				name = value.split('/').pop() || value;
				path = value;
			}
		}
		const locked = CUSTOM_FULL_LOCKED_GROUPS.has(group) || !!(inline && /FINAL/i.test(value));
		rules.push({
			key,
			group,
			name,
			path,
			value,
			inline,
			locked,
			keep: name === 'LocalAreaNetwork.list' || name === 'UnBan.list'
		});
	}
	if (!rules.some(r => r.key === 'url:' + CUSTOM_FULL_GITHUB_URL)) {
		const githubRule = {
			key: 'url:' + CUSTOM_FULL_GITHUB_URL,
			group: CUSTOM_FULL_GITHUB_GROUP,
			name: 'Github.list',
			path: 'Clash/Ruleset/Github.list',
			value: CUSTOM_FULL_GITHUB_URL,
			inline: false,
			locked: false,
			keep: false
		};
		let insertAt = -1;
		for (let i = 0; i < rules.length; i++) {
			if (rules[i].group === '💬 Ai平台') insertAt = i;
		}
		if (insertAt >= 0) rules.splice(insertAt + 1, 0, githubRule);
		else rules.push(githubRule);
	}
	if (!rules.some(r => r.key === 'url:' + CUSTOM_FULL_DISNEY_URL)) {
		const disneyRule = {
			key: 'url:' + CUSTOM_FULL_DISNEY_URL,
			group: CUSTOM_FULL_DISNEY_GROUP,
			name: 'DisneyPlus.list',
			path: 'Clash/Ruleset/DisneyPlus.list',
			value: CUSTOM_FULL_DISNEY_URL,
			inline: false,
			locked: false,
			keep: false
		};
		let insertAt = -1;
		for (let i = 0; i < rules.length; i++) {
			if (rules[i].group === '🎥 奈飞视频') insertAt = i;
		}
		if (insertAt >= 0) rules.splice(insertAt + 1, 0, disneyRule);
		else rules.push(disneyRule);
	}
	const groupMap = new Map();
	const groups = [];
	for (const r of rules) {
		if (!groupMap.has(r.group)) {
			const g = { name: r.group, locked: CUSTOM_FULL_LOCKED_GROUPS.has(r.group) };
			groupMap.set(r.group, g);
			groups.push(g);
		}
	}
	for (const tailName of CUSTOM_FULL_TAIL_GROUPS) {
		if (!groupMap.has(tailName)) {
			const g = { name: tailName, locked: true };
			groupMap.set(tailName, g);
			groups.push(g);
		}
	}
	return { groups, rules };
}

function cfCustomGroupFullName(group) {
	const icon = String(group && group.icon != null ? group.icon : '').trim();
	const name = String(group && group.name != null ? group.name : '').trim();
	return (icon ? icon + ' ' : '') + name;
}

function cfNewCustomGroupId(usedIds) {
	let id = '';
	do {
		id = 'cg_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
	} while (!id || usedIds.has(id));
	return id;
}

function cfNormalizeCustomGroups(rawList, options) {
	const opts = options || {};
	const strict = opts.strict !== false;
	const catalog = opts.catalog || null;
	const reserved = new Set(CUSTOM_FULL_TAIL_GROUPS.concat(CUSTOM_FULL_SELECTORS));
	if (catalog && Array.isArray(catalog.groups)) {
		for (const g of catalog.groups) reserved.add(g.name);
	}
	const list = Array.isArray(rawList) ? rawList : [];
	if (strict && list.length > CUSTOM_FULL_MAX_CUSTOM_GROUPS) {
		throw new Error('自定义策略组最多 ' + CUSTOM_FULL_MAX_CUSTOM_GROUPS + ' 个');
	}
	const usedIds = new Set();
	const usedNames = new Set();
	const out = [];
	let totalRules = 0;
	for (let i = 0; i < list.length; i++) {
		const raw = list[i];
		if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
			if (strict) throw new Error('第 ' + (i + 1) + ' 个自定义策略组格式无效');
			continue;
		}
		let id = String(raw.id || '').trim();
		if (!/^cg_[a-z0-9_-]{3,40}$/i.test(id) || usedIds.has(id)) {
			if (strict && id && usedIds.has(id)) throw new Error('自定义策略组 ID 重复：' + id);
			id = cfNewCustomGroupId(usedIds);
		}
		usedIds.add(id);
		const icon = String(raw.icon == null ? '' : raw.icon).trim();
		const iconValid = !icon || (Array.from(icon).length <= 4 && !/[\r\n,`]/.test(icon));
		if (!iconValid && strict) {
			throw new Error('第 ' + (i + 1) + ' 个自定义策略组图标格式无效（最多 4 个字符，不能包含逗号、反引号或换行）');
		}
		const safeIcon = iconValid ? icon : '';
		const name = String(raw.name == null ? '' : raw.name).trim();
		if (!name) {
			if (strict) throw new Error('第 ' + (i + 1) + ' 个自定义策略组缺少名称');
			continue;
		}
		if (name.length > 40 || /[\r\n,`]/.test(name)) {
			if (strict) throw new Error('自定义策略组名称过长，或包含不支持的字符（逗号、反引号、换行）');
			continue;
		}
		const fullName = (safeIcon ? safeIcon + ' ' : '') + name;
		if (fullName.length > 56) {
			if (strict) throw new Error('自定义策略组名称过长：' + fullName);
			continue;
		}
		if (reserved.has(fullName) || usedNames.has(fullName)) {
			if (strict) {
				if (reserved.has(fullName)) throw new Error('自定义策略组名称与已有规则集重复：' + fullName);
				throw new Error('自定义策略组名称重复：' + fullName);
			}
			continue;
		}
		if (CUSTOM_FULL_FORBIDDEN_CUSTOM_TOKENS.some(t => fullName.includes(t))) {
			if (strict) throw new Error('自定义策略组名称包含已移除或保留的分组关键字');
			continue;
		}
		const rawRules = Array.isArray(raw.rules) ? raw.rules : String(raw.rules == null ? '' : raw.rules).split(/\r?\n/);
		const rules = [];
		const seenRule = new Set();
		for (let j = 0; j < rawRules.length; j++) {
			const line = String(rawRules[j] == null ? '' : rawRules[j]).trim();
			if (!line) continue;
			const comma = line.indexOf(',');
			if (comma < 0) {
				if (strict) throw new Error('“' + name + '”第 ' + (j + 1) + ' 行格式错误：请使用 DOMAIN-SUFFIX,example.com 或 DOMAIN-KEYWORD,keyword');
				continue;
			}
			const type = line.slice(0, comma).trim().toUpperCase();
			let val = line.slice(comma + 1).trim();
			if (CUSTOM_FULL_CUSTOM_RULE_TYPES.indexOf(type) < 0) {
				if (strict) throw new Error('“' + name + '”第 ' + (j + 1) + ' 行仅支持 DOMAIN-KEYWORD 或 DOMAIN-SUFFIX');
				continue;
			}
			if (!val || /[\s,]/.test(val)) {
				if (strict) throw new Error('“' + name + '”第 ' + (j + 1) + ' 行规则值无效：不能为空，也不能包含空格或逗号');
				continue;
			}
			if (type === 'DOMAIN-SUFFIX') {
				val = val.replace(/^\.+/, '').toLowerCase();
				if (!val || val.length > 253 || !/^(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)*[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/.test(val)) {
					if (strict) throw new Error('“' + name + '”第 ' + (j + 1) + ' 行域名后缀格式无效：' + val);
					continue;
				}
			} else {
				val = val.toLowerCase();
				if (val.length > 120) {
					if (strict) throw new Error('“' + name + '”第 ' + (j + 1) + ' 行关键词过长');
					continue;
				}
			}
			const norm = type + ',' + val;
			if (seenRule.has(norm)) continue;
			seenRule.add(norm);
			rules.push(norm);
			totalRules++;
		}
		if (!rules.length) {
			if (strict) throw new Error('自定义策略组“' + name + '”至少需要一条有效规则');
			continue;
		}
		if (strict && rules.length > CUSTOM_FULL_MAX_CUSTOM_RULES) {
			throw new Error('自定义策略组“' + name + '”规则过多，最多 ' + CUSTOM_FULL_MAX_CUSTOM_RULES + ' 条');
		}
		if (strict && totalRules > CUSTOM_FULL_MAX_CUSTOM_RULES_TOTAL) {
			throw new Error('自定义策略组总规则数过多，最多 ' + CUSTOM_FULL_MAX_CUSTOM_RULES_TOTAL + ' 条');
		}
		usedNames.add(fullName);
		out.push({ id, icon: safeIcon, name, rules });
	}
	return out;
}

function cfCatalogWithCustomGroups(catalog, customGroups) {
	const groups = (catalog.groups || []).map(g => Object.assign({}, g));
	const rules = (catalog.rules || []).map(r => Object.assign({}, r));
	const baseNames = new Set(groups.map(g => g.name));
	for (const cg of (customGroups || [])) {
		const fullName = cfCustomGroupFullName(cg);
		if (baseNames.has(fullName)) throw new Error('自定义策略组名称与已有规则集重复：' + fullName);
		baseNames.add(fullName);
		groups.push({ name: fullName, locked: false, custom: true, customId: cg.id, icon: cg.icon || '', label: cg.name, customRules: cg.rules.slice() });
		for (let i = 0; i < cg.rules.length; i++) {
			const line = cg.rules[i];
			rules.push({
				key: 'custom:' + cg.id + ':' + i,
				group: fullName,
				name: line,
				path: '自定义规则 · ' + line.split(',')[0],
				value: '[]' + line,
				inline: true,
				locked: false,
				keep: false,
				custom: true,
				customGroupId: cg.id
			});
		}
	}
	return { groups, rules };
}

async function cfFetchFullSource(env) {
	let fetchError = '';
	try {
		const resp = await fetch(CUSTOM_FULL_UPSTREAM_URL, {
			headers: { 'User-Agent': 'ProxyTide-CustomFull' },
			signal: (typeof AbortSignal !== 'undefined' && AbortSignal.timeout) ? AbortSignal.timeout(15000) : undefined
		});
		if (resp.ok) {
			const text = await resp.text();
			if (/^\s*\[custom\]\s*$/m.test(text) && /^\s*custom_proxy_group=/m.test(text)) {
				if (env && env.KV) {
					try { await env.KV.put(CUSTOM_FULL_SOURCE_KV_KEY, text); } catch (_) {}
				}
				return text;
			}
			fetchError = '上游返回内容缺少 [custom] 或分组定义';
		} else {
			fetchError = 'HTTP ' + resp.status;
		}
	} catch (error) {
		fetchError = error && error.message ? error.message : String(error);
	}
	if (env && env.KV) {
		try {
			const cached = await env.KV.get(CUSTOM_FULL_SOURCE_KV_KEY);
			if (cached && /^\s*\[custom\]\s*$/m.test(cached) && /^\s*custom_proxy_group=/m.test(cached)) return cached;
		} catch (_) {}
	}
	throw new Error('无法读取 ACL4SSR Full 上游配置' + (fetchError ? '（' + fetchError + '）' : ''));
}

function cfCanonicalGroupOrder(catalog, rawOrder) {
	const known = new Set(catalog.groups.map(g => g.name));
	const tail = CUSTOM_FULL_TAIL_GROUPS.filter(n => known.has(n));
	const tailSet = new Set(tail);
	const middle = [];
	if (Array.isArray(rawOrder)) {
		for (const x of rawOrder) {
			const n = String(x || '').trim();
			if (known.has(n) && !tailSet.has(n) && !middle.includes(n)) middle.push(n);
		}
	}
	for (const g of catalog.groups) {
		if (!tailSet.has(g.name) && !middle.includes(g.name)) middle.push(g.name);
	}
	return [...middle, ...tail];
}

function cfCanonicalSelection(catalog, input) {
	const knownGroups = new Set(catalog.groups.map(g => g.name));
	const lockedGroups = new Set(catalog.groups.filter(g => g.locked || CUSTOM_FULL_LOCKED_GROUPS.has(g.name)).map(g => g.name));
	const rawDisabled = (input && Array.isArray(input.disabledGroups)) ? input.disabledGroups : [];
	const disabledGroups = [...new Set(rawDisabled.map(x => String(x || '').trim()).filter(g => knownGroups.has(g) && !lockedGroups.has(g)))];
	const allKeys = catalog.rules.map(r => r.key);
	const rawSelected = (input && Array.isArray(input.selectedRules)) ? input.selectedRules : null;
	const selectedSet = new Set(rawSelected ? rawSelected.map(x => String(x)) : allKeys);
	const selectedRules = [];
	for (const r of catalog.rules) {
		if (r.locked || r.custom || lockedGroups.has(r.group) || selectedSet.has(r.key)) selectedRules.push(r.key);
	}
	const groupOrder = cfCanonicalGroupOrder(catalog, input && input.groupOrder);
	return { disabledGroups, selectedRules, groupOrder };
}

function cfProxyGroupLine(group, directGroupActive) {
	const selectorList = CUSTOM_FULL_SELECTORS.join('`[]');
	if (group === CUSTOM_FULL_BLOCK_GROUP || group === CUSTOM_FULL_CLEAN_GROUP) {
		return 'custom_proxy_group=' + group + '`select`[]REJECT`[]DIRECT';
	}
	if (group === CUSTOM_FULL_DIRECT_GROUP) {
		return 'custom_proxy_group=' + group + '`select`[]DIRECT`[]' + selectorList;
	}
	if (group === CUSTOM_FULL_CATCH_ALL_GROUP) {
		return 'custom_proxy_group=' + group + '`select`[]' + selectorList + (directGroupActive ? '`[]' + CUSTOM_FULL_DIRECT_GROUP : '') + '`.*';
	}
	if (CUSTOM_FULL_DIRECT_FIRST_GROUPS.has(group)) {
		return 'custom_proxy_group=' + group + '`select`[]DIRECT`[]' + selectorList + '`.*';
	}
	return 'custom_proxy_group=' + group + '`select`[]' + selectorList + (directGroupActive ? '`[]' + CUSTOM_FULL_DIRECT_GROUP : '') + '`.*';
}

function cfBuildFullConfig(source, rawSelection, customGroupsInput) {
	const baseCatalog = cfParseFullCatalog(source);
	const rawCustomGroups = customGroupsInput !== undefined ? customGroupsInput : (rawSelection && rawSelection.customGroups);
	const customGroups = cfNormalizeCustomGroups(rawCustomGroups, { strict: true, catalog: baseCatalog });
	const catalog = cfCatalogWithCustomGroups(baseCatalog, customGroups);
	const selection = cfCanonicalSelection(catalog, rawSelection);
	const disabled = new Set(selection.disabledGroups);
	const selected = new Set(selection.selectedRules);
	const activeRules = [];
	const activeGroups = [];
	for (const groupName of selection.groupOrder) {
		if (disabled.has(groupName)) continue;
		const groupRules = catalog.rules.filter(r => r.group === groupName && (r.locked || r.custom || selected.has(r.key)));
		if (!groupRules.length) continue;
		activeRules.push(...groupRules);
		activeGroups.push(groupName);
	}
	const activeGroupNames = new Set(activeGroups);
	if (!activeRules.some(r => r.locked && /FINAL/i.test(r.value))) {
		throw new Error('上游 Full 配置缺少 FINAL 规则，拒绝生成');
	}
	if (!activeGroupNames.has(CUSTOM_FULL_CATCH_ALL_GROUP)) {
		throw new Error('生成配置缺少漏网之鱼分组定义');
	}
	const tailActual = activeGroups.slice(-CUSTOM_FULL_TAIL_GROUPS.length);
	if (tailActual.length !== CUSTOM_FULL_TAIL_GROUPS.length || tailActual.some((n, i) => n !== CUSTOM_FULL_TAIL_GROUPS[i])) {
		throw new Error('生成配置最后四个分组必须固定为：' + CUSTOM_FULL_TAIL_GROUPS.join(' / '));
	}
	const directGroupActive = activeGroupNames.has(CUSTOM_FULL_DIRECT_GROUP);
	const lines = [];
	lines.push('[custom]');
	lines.push(';ACL4SSR Online Full 自定义配置（由 ProxyTide 管理页生成）');
	lines.push(';Clash 按从上到下顺序匹配；最后四个分类固定为 全球直连 / 全球拦截 / 应用净化 / 漏网之鱼');
	lines.push('');
	for (const r of activeRules) {
		lines.push('ruleset=' + r.group + ',' + r.value);
	}
	lines.push('');
	lines.push(';设置分组标志位');
	for (const s of CUSTOM_FULL_SELECTORS) {
		lines.push('custom_proxy_group=' + s + '`select`.*');
	}
	for (const name of activeGroups) {
		lines.push(cfProxyGroupLine(name, directGroupActive));
	}
	lines.push('');
	lines.push('enable_rule_generator=true');
	lines.push('overwrite_original_rules=true');
	lines.push('');
	const content = lines.join('\n');
	for (const selecter of CUSTOM_FULL_SELECTORS) {
		if (!content.includes('custom_proxy_group=' + selecter + '`select`.*')) {
			throw new Error('生成配置缺少固定手动选择分组：' + selecter);
		}
	}
	for (const banned of ['🚀 节点选择', '♻️ 自动选择', '🚀 手动切换', '🛑 广告拦截', '🇭🇰 香港节点', 'url-test']) {
		if (content.includes(banned)) throw new Error('生成配置仍包含已移除的旧分组：' + banned);
	}
	const proxyGroupNames = lines.filter(line => line.startsWith('custom_proxy_group=')).map(line => line.slice('custom_proxy_group='.length).split('`')[0]);
	const tailDefined = proxyGroupNames.slice(-CUSTOM_FULL_TAIL_GROUPS.length);
	if (tailDefined.length !== CUSTOM_FULL_TAIL_GROUPS.length || tailDefined.some((n, i) => n !== CUSTOM_FULL_TAIL_GROUPS[i])) {
		throw new Error('生成配置最后四个分组顺序异常：' + tailDefined.join(' / '));
	}
	const definedGroups = new Set(proxyGroupNames);
	for (const line of content.split('\n')) {
		const m = line.match(/^ruleset=([^,]+),(.+)$/);
		if (m && !definedGroups.has(m[1]) && !activeGroupNames.has(m[1])) {
			throw new Error('规则目标缺少对应分组：' + m[1]);
		}
	}
	for (const name of activeGroupNames) {
		if (!definedGroups.has(name)) {
			throw new Error('缺少分组定义：' + name);
		}
	}
	return {
		content,
		catalog,
		baseCatalog,
		customGroups,
		selection,
		activeRules,
		activeGroups,
		activeRuleCount: activeRules.length
	};
}

async function cfReadMeta(env) {
	if (!env || !env.KV) return null;
	try {
		const raw = await env.KV.get(CUSTOM_FULL_KV_KEY);
		if (!raw) return null;
		const obj = JSON.parse(raw);
		return (obj && typeof obj === 'object') ? obj : null;
	} catch (_) {
		return null;
	}
}

function cfMetaWithoutCustomGroups(meta) {
	if (!meta || typeof meta !== 'object') return meta;
	const copy = Object.assign({}, meta);
	delete copy.customGroups;
	return copy;
}

async function cfReadCustomGroupsRaw(env, meta) {
	let hasDedicated = false;
	let groups = [];
	if (env && env.KV) {
		try {
			const raw = await env.KV.get(CUSTOM_FULL_CUSTOM_GROUPS_KV_KEY);
			if (raw !== null && raw !== undefined && raw !== '') {
				const obj = JSON.parse(raw);
				if (Array.isArray(obj)) groups = obj;
				else if (obj && Array.isArray(obj.customGroups)) groups = obj.customGroups;
				hasDedicated = true;
			}
		} catch (_) {}
	}
	if (!hasDedicated && meta && Array.isArray(meta.customGroups)) {
		groups = meta.customGroups;
	}
	return { groups, hasDedicated: hasDedicated };
}

async function cfWriteCustomGroups(env, customGroups) {
	if (!env || !env.KV) return;
	const payload = {
		version: 1,
		updatedAt: new Date().toISOString(),
		customGroups: Array.isArray(customGroups) ? customGroups : []
	};
	await env.KV.put(CUSTOM_FULL_CUSTOM_GROUPS_KV_KEY, JSON.stringify(payload));
}

async function cfMigrateLegacyCustomGroups(env, meta, catalog) {
	if (!env || !env.KV || !meta || !Object.prototype.hasOwnProperty.call(meta, 'customGroups')) return meta;
	const normalized = cfNormalizeCustomGroups(meta.customGroups || [], { strict: false, catalog });
	try {
		await cfWriteCustomGroups(env, normalized);
		const cleaned = cfMetaWithoutCustomGroups(meta);
		await env.KV.put(CUSTOM_FULL_KV_KEY, JSON.stringify(cleaned));
		return cleaned;
	} catch (_) {
		return meta;
	}
}

async function resolveActiveSubConfig(env, fallbackConfig) {
	const fallback = fallbackConfig || (env && env.SUBCONFIG) || subConfig;
	const meta = await cfReadMeta(env);
	if (meta && meta.enabled === true && typeof meta.activePath === 'string' && /^config\/custom-full\/[A-Za-z0-9._-]+\.ini$/.test(meta.activePath)) {
		return meta.activePath;
	}
	return fallback;
}

async function callSubApiVfs(env, method, path, content) {
	const binding = getSubApiBinding(env);
	if (!binding) return { ok: false, status: 0, text: JSON.stringify({ error: '未绑定 SUBAPI_SERVICE' }) };
	const headers = { 'content-type': 'application/json' };
	if (env.SUBAPI_KEY) headers['x-subapi-key'] = env.SUBAPI_KEY;
	try {
		const target = 'https://personal-subapi.internal/internal/vfs' + (method === 'GET' ? ('?path=' + encodeURIComponent(path)) : '');
		const resp = await binding.fetch(target, {
			method,
			headers,
			body: method === 'PUT' || method === 'POST' ? JSON.stringify({ path, content }) : undefined
		});
		const text = await resp.text();
		return { ok: resp.ok, status: resp.status, text };
	} catch (error) {
		return { ok: false, status: 502, text: JSON.stringify({ error: '调用内部 VFS 异常: ' + (error && error.message ? error.message : error) }) };
	}
}

async function cfTestGeneratedConfig(env, configPath) {
	const diagProxy = 'ss://YWVzLTEyOC1nY206ZGlhZ25vc3RpYw==@127.0.0.1:1#diag';
	try {
		const resp = await callSubApi(env, {
			target: 'clash',
			config: configPath,
			emoji: false,
			list: false,
			tfo: false,
			scv: false,
			fdn: false,
			sort: false,
			new_name: true,
			data: [diagProxy]
		});
		const text = resp.text || '';
		const hasBase = /(^|\n)proxies\s*:/.test(text) && /(^|\n)proxy-groups\s*:/.test(text);
		const hasFinal = text.includes(CUSTOM_FULL_CATCH_ALL_GROUP);
		const ok = resp.ok && hasBase && hasFinal;
		return { ok, status: resp.status, error: ok ? '' : 提取错误信息(text) };
	} catch (error) {
		return { ok: false, status: 0, error: error && error.message ? error.message : String(error) };
	}
}

const CUSTOM_FULL_HISTORY_KV_KEY = 'CUSTOM_FULL_HISTORY.txt';
const CUSTOM_FULL_HISTORY_MAX = 5;
let customConfigWriteChain = Promise.resolve();

function withCustomConfigWriteLock(fn) {
	const run = customConfigWriteChain.then(fn, fn);
	customConfigWriteChain = run.catch(() => {});
	return run;
}

async function cfReadHistory(env) {
	if (!env || !env.KV) return [];
	try {
		const raw = await env.KV.get(CUSTOM_FULL_HISTORY_KV_KEY);
		const arr = raw ? JSON.parse(raw) : [];
		return Array.isArray(arr) ? arr.filter(x => x && typeof x === 'object') : [];
	} catch (_) { return []; }
}

async function cfAppendHistoryAndPrune(env, previousMeta, previousCustomGroups) {
	if (!env || !env.KV || !previousMeta) return [];
	const history = await cfReadHistory(env);
	const snapshot = {
		id: String(previousMeta.updatedAt || Date.now()),
		savedAt: previousMeta.updatedAt || new Date().toISOString(),
		meta: cfMetaWithoutCustomGroups(previousMeta),
		customGroups: Array.isArray(previousCustomGroups) ? previousCustomGroups : []
	};
	const deduped = history.filter(x => x.id !== snapshot.id);
	deduped.unshift(snapshot);
	const trimmed = deduped.slice(0, CUSTOM_FULL_HISTORY_MAX);
	try { await env.KV.put(CUSTOM_FULL_HISTORY_KV_KEY, JSON.stringify(trimmed)); } catch (_) {}
	// 清理不再被当前版本或历史版本引用的旧 custom-full VFS 配置，避免 VFS 无限增长
	const keepPaths = new Set();
	if (previousMeta && previousMeta.activePath) keepPaths.add(previousMeta.activePath);
	for (const h of trimmed) if (h.meta && h.meta.activePath) keepPaths.add(h.meta.activePath);
	const oldPaths = history.map(h => h.meta && h.meta.activePath).filter(Boolean);
	for (const oldPath of new Set(oldPaths)) {
		if (!keepPaths.has(oldPath) && /^config\/custom-full\/[A-Za-z0-9._-]+\.ini$/.test(oldPath)) {
			await cfDeleteVfsPath(env, oldPath);
		}
	}
	return trimmed;
}

async function cfDeleteVfsPath(env, path) {
	const binding = getSubApiBinding(env);
	if (!binding) return false;
	try {
		const target = 'https://personal-subapi.internal/internal/vfs?path=' + encodeURIComponent(path);
		const resp = await binding.fetch(target, { method: 'DELETE' });
		return resp.ok;
	} catch (_) { return false; }
}

async function cfHandleRollback(request, env, body) {
	const history = await cfReadHistory(env);
	const targetId = String(body.historyId || body.targetUpdatedAt || '');
	const snapshot = history.find(x => String(x.id) === targetId);
	if (!snapshot) return cfJsonResponse({ ok: false, error: '找不到指定的历史版本' }, 404);
	const meta = snapshot.meta || {};
	if (!meta.activePath || !/^config\/custom-full\/[A-Za-z0-9._-]+\.ini$/.test(meta.activePath)) {
		return cfJsonResponse({ ok: false, error: '该历史版本没有可回滚的配置路径' }, 400);
	}
	const existing = await cfReadMeta(env);
	const existingGroups = (await cfReadCustomGroupsRaw(env, existing)).groups;
	if (existing) await cfAppendHistoryAndPrune(env, existing, existingGroups);
	const restoredGroups = cfNormalizeCustomGroups(snapshot.customGroups || [], { strict: false });
	await cfWriteCustomGroups(env, restoredGroups);
	const next = {
		version: 2,
		enabled: meta.enabled !== false,
		disabledGroups: Array.isArray(meta.disabledGroups) ? meta.disabledGroups : [],
		selectedRules: Array.isArray(meta.selectedRules) ? meta.selectedRules : null,
		groupOrder: Array.isArray(meta.groupOrder) ? meta.groupOrder : [],
		activePath: meta.activePath,
		updatedAt: new Date().toISOString(),
		ruleCount: Number(meta.ruleCount) || 0,
		groupCount: Number(meta.groupCount) || 0,
		rolledBackFrom: targetId
	};
	await env.KV.put(CUSTOM_FULL_KV_KEY, JSON.stringify(next));
	return cfJsonResponse({
		ok: true,
		saved: Object.assign({}, next, { customGroups: restoredGroups }),
		activeConfig: next.enabled ? next.activePath : ((env && env.SUBCONFIG) || subConfig),
		converted: false,
		message: '已回滚到历史版本'
	});
}

async function handleCustomFullConfig(request, env) {
	if (request.method !== 'POST') return _handleCustomFullConfigUnlocked(request, env);
	return withCustomConfigWriteLock(() => _handleCustomFullConfigUnlocked(request, env));
}

async function _handleCustomFullConfigUnlocked(request, env) {
	try {
		const fallbackConfig = (env && env.SUBCONFIG) || subConfig;
		if (request.method === 'GET') {
			const source = await cfFetchFullSource(env);
			const catalog = cfParseFullCatalog(source);
			let meta = await cfReadMeta(env);
			const customRaw = await cfReadCustomGroupsRaw(env, meta);
			if (!customRaw.hasDedicated && meta && Object.prototype.hasOwnProperty.call(meta, 'customGroups')) {
				meta = await cfMigrateLegacyCustomGroups(env, meta, catalog);
			}
			const customGroups = cfNormalizeCustomGroups(customRaw.groups || [], { strict: false, catalog });
			const saved = meta ? Object.assign({}, cfMetaWithoutCustomGroups(meta), { customGroups }) : null;
			if (env && env.KV) {
				try {
					await env.KV.put(CUSTOM_FULL_CATALOG_KV_KEY, JSON.stringify({ fetchedAt: new Date().toISOString(), catalog }));
				} catch (_) {}
			}
			const activeConfig = await resolveActiveSubConfig(env, fallbackConfig);
			const history = await cfReadHistory(env);
			return cfJsonResponse({
				ok: true,
				catalog,
				saved,
				defaultConfig: fallbackConfig,
				activeConfig,
				history: history.map(h => ({ id: h.id, savedAt: h.savedAt, enabled: !!(h.meta && h.meta.enabled), activePath: h.meta && h.meta.activePath })),
				totalRules: catalog.rules.length
			});
		}
		if (request.method !== 'POST') {
			return cfJsonResponse({ ok: false, error: '只支持 GET / POST' }, 405);
		}
		if (!env || !env.KV) {
			return cfJsonResponse({ ok: false, error: '当前站点未绑定 KV，无法保存自定义配置' }, 400);
		}
		let body = null;
		try { body = await request.json(); } catch (_) {}
		if (!body || typeof body !== 'object' || Array.isArray(body)) {
			return cfJsonResponse({ ok: false, error: '请求格式无效' }, 400);
		}
		if (body.action === 'rollback') {
			return await cfHandleRollback(request, env, body);
		}
		const existing = await cfReadMeta(env);
		const prevGroupsForHistory = existing ? (await cfReadCustomGroupsRaw(env, existing)).groups : [];
		// 乐观并发控制：页面加载后若其他标签页/设备已保存新版本，本次提交返回 409，避免静默覆盖。
		if (body.baseUpdated && existing && existing.updatedAt && String(body.baseUpdated) !== String(existing.updatedAt)) {
			return cfJsonResponse({
				ok: false,
				error: '配置已在其他页面或设备更新，请刷新后重新保存，避免覆盖较新的改动',
				code: 'CONFLICT',
				currentUpdatedAt: existing.updatedAt,
				current: Object.assign({}, cfMetaWithoutCustomGroups(existing), { customGroups: (await cfReadCustomGroupsRaw(env, existing)).groups })
			}, 409);
		}
		if (body.enabled === false) {
			const prev = existing || {};
			const disabledGroups = Array.isArray(body.disabledGroups)
				? body.disabledGroups.map(x => String(x))
				: (Array.isArray(prev.disabledGroups) ? prev.disabledGroups : []);
			const selectedRules = Array.isArray(body.selectedRules)
				? body.selectedRules.map(x => String(x))
				: (Array.isArray(prev.selectedRules) ? prev.selectedRules : null);
			const groupOrder = Array.isArray(body.groupOrder)
				? body.groupOrder.map(x => String(x))
				: (Array.isArray(prev.groupOrder) ? prev.groupOrder : []);
			const rawCustom = body.customGroups !== undefined
				? body.customGroups
				: (await cfReadCustomGroupsRaw(env, prev)).groups;
			const customGroups = cfNormalizeCustomGroups(rawCustom, { strict: false });
			if (existing) await cfAppendHistoryAndPrune(env, existing, prevGroupsForHistory);
			await cfWriteCustomGroups(env, customGroups);
			const next = {
				version: 2,
				enabled: false,
				disabledGroups,
				selectedRules,
				groupOrder,
				activePath: typeof prev.activePath === 'string' ? prev.activePath : '',
				updatedAt: new Date().toISOString()
			};
			await env.KV.put(CUSTOM_FULL_KV_KEY, JSON.stringify(next));
			return cfJsonResponse({
				ok: true,
				saved: Object.assign({}, next, { customGroups }),
				activeConfig: fallbackConfig,
				converted: false,
				message: '已停用自定义配置，订阅恢复默认配置'
			});
		}
		const source = await cfFetchFullSource(env);
		const baseCatalog = cfParseFullCatalog(source);
		const rawCustom = body.customGroups !== undefined
			? body.customGroups
			: (await cfReadCustomGroupsRaw(env, existing)).groups;
		const customGroups = cfNormalizeCustomGroups(rawCustom, { strict: true, catalog: baseCatalog });
		const built = cfBuildFullConfig(source, {
			disabledGroups: Array.isArray(body.disabledGroups) ? body.disabledGroups : [],
			selectedRules: Array.isArray(body.selectedRules) ? body.selectedRules : undefined,
			groupOrder: Array.isArray(body.groupOrder) ? body.groupOrder : undefined
		}, customGroups);
		if (!getSubApiBinding(env)) {
			return cfJsonResponse({ ok: false, error: '当前站点未绑定 SUBAPI_SERVICE，无法写入自定义配置' }, 502);
		}
		let hostSlug = 'site';
		try { hostSlug = (new URL(request.url).hostname || 'site').replace(/[^A-Za-z0-9._-]/g, '-').slice(0, 60) || 'site'; } catch (_) {}
		const newPath = 'config/custom-full/' + hostSlug + '-' + Date.now() + '.ini';
		const writeResp = await callSubApiVfs(env, 'PUT', newPath, built.content);
		if (!writeResp.ok) {
			return cfJsonResponse({ ok: false, error: '写入内部 VFS 失败：' + 提取错误信息(writeResp.text || '') }, 502);
		}
		const test = await cfTestGeneratedConfig(env, newPath);
		if (!test.ok) {
			return cfJsonResponse({ ok: false, error: '生成配置转换校验失败：' + test.error, path: newPath }, 502);
		}
		const next = {
			version: 2,
			enabled: true,
			disabledGroups: built.selection.disabledGroups,
			selectedRules: built.selection.selectedRules,
			groupOrder: built.selection.groupOrder,
			activePath: newPath,
			updatedAt: new Date().toISOString(),
			ruleCount: built.activeRuleCount,
			groupCount: built.activeGroups.length
		};
		await cfWriteCustomGroups(env, built.customGroups);
		if (existing) await cfAppendHistoryAndPrune(env, existing, prevGroupsForHistory);
		await env.KV.put(CUSTOM_FULL_KV_KEY, JSON.stringify(next));
		try {
			await env.KV.put(CUSTOM_FULL_CATALOG_KV_KEY, JSON.stringify({ fetchedAt: new Date().toISOString(), catalog: built.catalog }));
		} catch (_) {}
		return cfJsonResponse({
			ok: true,
			saved: Object.assign({}, next, { customGroups: built.customGroups }),
			activeConfig: newPath,
			converted: true,
			activeRuleCount: built.activeRuleCount,
			activeGroups: built.activeGroups,
			message: '已保存并启用，内部转换测试正常'
		});
	} catch (error) {
		return cfJsonResponse({ ok: false, error: error && error.message ? error.message : String(error) }, 500);
	}
}

async function buildRegionPayload(env, src, pref, ownUris) {
	const savedPrefs = await readSourceRegionPreferences(env);
	const allInputUris = dedupeLines([...ownUris, ...(src.uriLines || [])]);
	const names = [];
	for (const line of allInputUris) names.push(extractUriNodeName(line));
	for (const entry of (src.structured || [])) {
		for (const n of extractStructuredNodeNames(entry)) names.push(n);
	}
	const nodeError = '';

	const counts = {};
	for (const n of names) {
		if (!n) continue;
		const code = detectRegion(n);
		counts[code] = (counts[code] || 0) + 1;
	}
	const codeSet = new Set(Object.keys(counts));
	if (!pref.all) for (const c of pref.selectedList) codeSet.add(c);
	const regions = [...codeSet].map(code => ({
		code,
		label: REGION_LABELS[code] || code,
		count: counts[code] || 0
	})).sort((a, b) => (b.count - a.count) || a.code.localeCompare(b.code));
	const selected = pref.all ? regions.map(r => r.code) : pref.selectedList;
	const srcErrors = (src.diagnostics || []).filter(d => !d.ok).map(d => `${d.host}：${d.message}`);

	// 按机场/订阅域名中间段聚合每个订阅源，返回独立的地区统计与保存状态
	const cards = new Map();
	for (const s of (src.perSource || [])) {
		if (!s.ok) continue;
		let card = cards.get(s.key);
		if (!card) {
			const saved = savedPrefs[s.key];
			card = {
				key: s.key,
				alias: (saved && saved.alias) || s.defaultAlias || s.key,
				defaultAlias: s.defaultAlias || s.key,
				hosts: [],
				totalNodes: 0,
				counts: {},
				custom: !!saved,
				hadRelay: false,
				hadDirect: false,
				directCode: '',
				directError: '',
				directReason: ''
			};
			cards.set(s.key, card);
		}
		if (s.host && !card.hosts.includes(s.host)) card.hosts.push(s.host);
		if (s.via === 'relay') {
			card.hadRelay = true;
			if (!card.directCode && s.directCode) card.directCode = s.directCode;
			if (!card.directError && s.directError) card.directError = s.directError;
			if (!card.directReason && s.directReason) card.directReason = s.directReason;
		} else {
			card.hadDirect = true;
		}
		const srcNames = subscriptionSourceNodeNames({ ok: true, type: s.type, data: s.rawData });
		card.totalNodes += srcNames.length || (Number(s.nodeCount) || 0);
		for (const n of srcNames) {
			if (!n) continue;
			const code = detectRegion(n);
			card.counts[code] = (card.counts[code] || 0) + 1;
		}
	}
	const sources = [...cards.values()].map(card => {
		const saved = savedPrefs[card.key];
		const allSelected = saved ? saved.all : pref.all;
		const selectedList = saved ? saved.selectedList : pref.selectedList;
		const selectedSet = saved ? (saved.all ? null : saved.selected) : (pref.all ? null : pref.selected);
		const cardCodes = new Set(Object.keys(card.counts));
		if (!allSelected && selectedSet) for (const c of selectedList) cardCodes.add(c);
		const cardRegions = [...cardCodes].map(code => ({
			code,
			label: REGION_LABELS[code] || code,
			count: card.counts[code] || 0
		})).sort((a, b) => (b.count - a.count) || a.code.localeCompare(b.code));
		const cardSelected = allSelected ? cardRegions.map(r => r.code) : selectedList;
		return {
			key: card.key,
			alias: card.alias,
			defaultAlias: card.defaultAlias,
			hosts: card.hosts,
			totalNodes: card.totalNodes,
			custom: !!saved,
			allSelected,
			selected: cardSelected,
			regions: cardRegions,
			via: card.hadRelay ? 'relay' : 'direct',
			directCode: card.directCode,
			directError: card.directError,
			directReason: card.directReason
		};
	}).sort((a, b) => (b.totalNodes - a.totalNodes) || a.key.localeCompare(b.key));

	return {
		ok: true,
		allSelected: pref.all,
		selected,
		regions,
		totalNodes: names.length,
		error: nodeError,
		sourceErrors: srcErrors,
		sources
	};
}

async function handleRegions(request, env, relay) {
	const headers = { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' };
	try {
		const pref = await readRegionPreference(env);
		if (request.method === 'POST') {
			if (!env || !env.KV) {
				return new Response(JSON.stringify({ ok: false, error: '当前站点未绑定 KV，无法保存地区选择' }), { status: 400, headers });
			}
			let body = null;
			try { body = await request.json(); } catch (_) {}
			if (!body || typeof body !== 'object') {
				return new Response(JSON.stringify({ ok: false, error: '请求格式无效' }), { status: 400, headers });
			}

			// 保存单个机场/订阅源的别名与独立地区选择
			if (body.sourceKey !== undefined) {
				const key = String(body.sourceKey || '').trim().toLowerCase();
				if (!/^[a-z0-9._-]{1,100}$/.test(key)) {
					return new Response(JSON.stringify({ ok: false, error: '订阅源标识无效' }), { status: 400, headers });
				}
				const store = await readSourceRegionStore(env);
				if (body.clear === true) {
					delete store.sources[key];
					await env.KV.put(SOURCE_REGION_KV_KEY, JSON.stringify({ version: 1, sources: store.sources }));
					return new Response(JSON.stringify({ ok: true, sourceKey: key, cleared: true }), { headers });
				}
				const alias = String(body.alias || '').replace(/[\r\n\t]/g, ' ').trim().slice(0, 60);
				if (body.all === true) {
					store.sources[key] = alias ? { alias, all: true, selected: [] } : { all: true, selected: [] };
					await env.KV.put(SOURCE_REGION_KV_KEY, JSON.stringify({ version: 1, sources: store.sources }));
					return new Response(JSON.stringify({ ok: true, sourceKey: key, alias, allSelected: true, selected: [] }), { headers });
				}
				const codes = normalizeRegionCodes(body.selected);
				if (!codes.length) {
					return new Response(JSON.stringify({ ok: false, error: '至少选择一个地区' }), { status: 400, headers });
				}
				store.sources[key] = alias ? { alias, all: false, selected: codes } : { all: false, selected: codes };
				await env.KV.put(SOURCE_REGION_KV_KEY, JSON.stringify({ version: 1, sources: store.sources }));
				return new Response(JSON.stringify({ ok: true, sourceKey: key, alias, allSelected: false, selected: codes }), { headers });
			}

			// 保存全局默认地区选择
			if (body.all === true) {
				await env.KV.put(REGION_KV_KEY, '*');
				return new Response(JSON.stringify({ ok: true, allSelected: true, selected: [] }), { headers });
			}
			const codes = normalizeRegionCodes(body.selected);
			if (!codes.length) {
				return new Response(JSON.stringify({ ok: false, error: '至少选择一个地区' }), { status: 400, headers });
			}
			await env.KV.put(REGION_KV_KEY, JSON.stringify(codes));
			return new Response(JSON.stringify({ ok: true, allSelected: false, selected: codes }), { headers });
		}

		let raw = '';
		if (env && env.KV) {
			await 迁移地址列表(env, 'LINK.txt');
			raw = await env.KV.get('LINK.txt') || env.LINK || '';
		} else if (env) {
			raw = env.LINK || '';
		}
		const extraUrls = env && env.LINKSUB ? await ADD(env.LINKSUB) : [];
		const lines = splitMixedLinkItems(await ADD(raw + '\n' + extraUrls.join('\n')));
		const own = [];
		const subs = [];
		for (const x of lines) {
			const item = x.trim();
			if (!item) continue;
			if (/^https?:\/\//i.test(item)) subs.push(item); else own.push(item);
		}
		if (env && env.WARP) {
			for (const w of await ADD(env.WARP)) {
				const item = w.trim();
				if (!item) continue;
				if (/^https?:\/\//i.test(item)) subs.push(item); else own.push(item);
			}
		}
		const uniqSubs = [...new Set(subs)];
		const ownUris = extractOwnNodeLines(own.join('\n'));
		const src = await getSUB(uniqSubs, { applyAlias: false, relay, env });
		const payload = await buildRegionPayload(env, src, pref, ownUris);
		return new Response(JSON.stringify(payload), { headers });
	} catch (error) {
		return new Response(JSON.stringify({ ok: false, error: error && error.message ? error.message : String(error) }), { status: 500, headers });
	}
}
function decodeBase64ToText(str) {
	let clean = String(str || '').replace(/^\uFEFF/, '').replace(/\s+/g, '');
	if (!clean) return null;
	clean = clean.replace(/-/g, '+').replace(/_/g, '/');
	if (!/^[A-Za-z0-9+/]*={0,2}$/.test(clean)) return null;
	const rem = clean.length % 4;
	if (rem === 1) return null;
	if (rem) clean += '='.repeat(4 - rem);
	try {
		const bin = atob(clean);
		const bytes = new Uint8Array(bin.length);
		for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
		return new TextDecoder('utf-8', { fatal: false }).decode(bytes);
	} catch (_) {
		return null;
	}
}

function looksLikeLooseBase64(str) {
	const clean = String(str || '').replace(/^\uFEFF/, '').replace(/\s+/g, '');
	if (clean.length < 16 || clean.length > MAX_SUB_BYTES * 1.5) return false;
	return /^[A-Za-z0-9+/_=-]+$/.test(clean);
}

function isHtmlErrorPage(content, contentType = '') {
	const trimmed = String(content || '').replace(/^\uFEFF/, '').trim();
	if (!trimmed) return false;
	if (/^(?:<!doctype\s+html|<html\b|<head\b|<body\b)/i.test(trimmed)) return true;
	if (/<title[^>]*>\s*(?:just a moment|attention required|access denied|404|403|error)/i.test(trimmed)) return true;
	return /text\/html/i.test(contentType || '') && /<html\b|<body\b|<title>/i.test(trimmed);
}

function parseJsonLoose(text) {
	const trimmed = String(text || '').replace(/^\uFEFF/, '').trim();
	if (!trimmed.startsWith('{') && !trimmed.startsWith('[')) return null;
	try { return JSON.parse(trimmed); } catch (_) { return null; }
}

function detectClashYaml(text) {
	const s = String(text || '');
	if (!/^\s*[{[]/.test(s) && /(^|\n)\s*proxies\s*:/m.test(s)) return true;
	return false;
}

function countClashYamlProxies(text) {
	return extractClashProxyEntries(text).entries.length;
}

function cleanObj(obj) {
	const out = {};
	for (const [k, v] of Object.entries(obj || {})) {
		if (v === undefined || v === null || v === '') continue;
		if (Array.isArray(v) && v.length === 0) continue;
		out[k] = v;
	}
	return out;
}

function parseSemicolonOpts(str) {
	const out = {};
	for (const part of String(str || '').split(';')) {
		const p = part.trim();
		if (!p) continue;
		const i = p.indexOf('=');
		if (i > 0) out[p.slice(0, i).trim()] = p.slice(i + 1).trim();
		else out[p] = true;
	}
	return out;
}

function pluginToClash(plugin, opts) {
	if (!plugin) return null;
	const raw = `${plugin}${opts ? String(opts).startsWith(';') ? opts : ';' + opts : ''}`;
	const parts = raw.split(';').map(x => x.trim()).filter(Boolean);
	const name = parts.shift() || '';
	const kv = parseSemicolonOpts(parts.join(';'));
	if (name === 'obfs-local' || name === 'simple-obfs' || name === 'obfs') {
		return { plugin: 'obfs', 'plugin-opts': cleanObj({ mode: kv.obfs || kv.mode || 'http', host: kv['obfs-host'] || kv.host }) };
	}
	if (name === 'v2ray-plugin') {
		return { plugin: 'v2ray-plugin', 'plugin-opts': cleanObj({ mode: kv.mode || 'websocket', tls: kv.tls === 'true' || kv.tls === '1' || kv.tls === true, host: kv.host, path: kv.path }) };
	}
	if (name === 'gost-plugin') {
		return { plugin: 'gost-plugin', 'plugin-opts': kv };
	}
	return null;
}

function convertSip008ToClash(obj) {
	const servers = Array.isArray(obj?.servers) ? obj.servers : (Array.isArray(obj) ? obj : null);
	if (!servers) return null;
	const proxies = [];
	for (const s of servers) {
		if (!s || typeof s !== 'object') continue;
		const server = s.server || s.address;
		const port = Number(s.server_port || s.port || s.serverPort);
		const method = s.method || s.cipher;
		if (!server || !port || !method) continue;
		const p = cleanObj({
			name: String(s.remarks || s.name || s.id || `SS ${server}`),
			type: 'ss',
			server: String(server),
			port,
			cipher: String(method),
			password: String(s.password ?? ''),
			udp: true,
		});
		const plug = pluginToClash(s.plugin, s.plugin_opts || s.pluginOpts);
		if (plug) Object.assign(p, plug);
		proxies.push(p);
	}
	return proxies.length ? proxies : null;
}

function singboxTransportToClash(out) {
	const t = out?.transport;
	if (!t || typeof t !== 'object') return {};
	if (t.type === 'ws') {
		const ws = cleanObj({ path: t.path || '/', headers: t.headers && Object.keys(t.headers).length ? t.headers : undefined });
		if (t.max_early_data) {
			ws['max-early-data'] = t.max_early_data;
			ws['early-data-header-name'] = t.early_data_header_name || 'Sec-WebSocket-Protocol';
		}
		return { network: 'ws', 'ws-opts': ws };
	}
	if (t.type === 'grpc') return { network: 'grpc', 'grpc-opts': { 'grpc-service-name': t.service_name || '' } };
	if (t.type === 'http') {
		const host = Array.isArray(t.host) ? t.host : (t.host ? [t.host] : undefined);
		return { network: 'h2', 'h2-opts': cleanObj({ host, path: t.path || '/' }) };
	}
	if (t.type === 'httpupgrade') {
		return { network: 'ws', 'ws-opts': cleanObj({ path: t.path || '/', headers: t.headers || undefined }), 'v2ray-http-upgrade': true };
	}
	return {};
}

function convertSingboxToClash(obj) {
	const outs = Array.isArray(obj?.outbounds) ? obj.outbounds : [];
	const proxies = [];
	for (const o of outs) {
		if (!o || typeof o !== 'object') continue;
		const type = o.type;
		if (!['vless', 'vmess', 'trojan', 'shadowsocks', 'hysteria2', 'hysteria', 'tuic', 'socks', 'http'].includes(type)) continue;
		if (!o.server || !o.server_port) continue;
		const tls = o.tls || {};
		const tlsEnabled = !!tls.enabled;
		const transport = singboxTransportToClash(o);
		const name = String(o.tag || `${type}-${o.server}`);
		let p = null;
		if (type === 'vless') {
			p = { name, type: 'vless', server: o.server, port: Number(o.server_port), uuid: o.uuid || '', udp: true, tls: tlsEnabled };
			if (tlsEnabled) {
				p.servername = tls.server_name || o.server;
				if (tls.insecure) p['skip-cert-verify'] = true;
				if (tls.utls && tls.utls.fingerprint) p['client-fingerprint'] = tls.utls.fingerprint;
				if (Array.isArray(tls.alpn) && tls.alpn.length) p.alpn = tls.alpn;
				if (tls.reality && tls.reality.enabled) p['reality-opts'] = cleanObj({ 'public-key': tls.reality.public_key, 'short-id': tls.reality.short_id });
			}
			if (o.flow) p.flow = o.flow;
			if (o.packet_encoding) p['packet-encoding'] = o.packet_encoding;
			Object.assign(p, transport);
		} else if (type === 'vmess') {
			p = { name, type: 'vmess', server: o.server, port: Number(o.server_port), uuid: o.uuid || '', alterId: Number(o.alter_id) || 0, cipher: o.security || 'auto', udp: true, tls: tlsEnabled };
			if (tlsEnabled) {
				p.servername = tls.server_name || o.server;
				if (tls.insecure) p['skip-cert-verify'] = true;
				if (tls.utls && tls.utls.fingerprint) p['client-fingerprint'] = tls.utls.fingerprint;
				if (Array.isArray(tls.alpn) && tls.alpn.length) p.alpn = tls.alpn;
			}
			Object.assign(p, transport);
		} else if (type === 'trojan') {
			p = { name, type: 'trojan', server: o.server, port: Number(o.server_port), password: o.password || '', udp: true, sni: tls.server_name || o.server, 'skip-cert-verify': !!tls.insecure };
			if (Array.isArray(tls.alpn) && tls.alpn.length) p.alpn = tls.alpn;
			if (tls.utls && tls.utls.fingerprint) p['client-fingerprint'] = tls.utls.fingerprint;
			Object.assign(p, transport);
		} else if (type === 'shadowsocks') {
			p = { name, type: 'ss', server: o.server, port: Number(o.server_port), cipher: o.method || '', password: o.password || '', udp: true };
			const plug = pluginToClash(o.plugin, o.plugin_opts);
			if (plug) Object.assign(p, plug);
		} else if (type === 'hysteria2') {
			p = { name, type: 'hysteria2', server: o.server, port: Number(o.server_port), password: o.password || '', sni: tls.server_name || o.server, 'skip-cert-verify': !!tls.insecure, udp: true };
			if (o.obfs && o.obfs.type) {
				p.obfs = o.obfs.type;
				if (o.obfs.password) p['obfs-password'] = o.obfs.password;
			}
			if (Array.isArray(tls.alpn) && tls.alpn.length) p.alpn = tls.alpn;
		} else if (type === 'hysteria') {
			p = { name, type: 'hysteria', server: o.server, port: Number(o.server_port), 'auth-str': o.auth_str || '', sni: tls.server_name || o.server, 'skip-cert-verify': !!tls.insecure, udp: true };
			if (o.obfs) p.obfs = o.obfs;
			if (o.protocol) p.protocol = o.protocol;
		} else if (type === 'tuic') {
			p = { name, type: 'tuic', server: o.server, port: Number(o.server_port), uuid: o.uuid || '', password: o.password || '', sni: tls.server_name || o.server, 'skip-cert-verify': !!tls.insecure, udp: true };
			if (Array.isArray(tls.alpn) && tls.alpn.length) p.alpn = tls.alpn;
			if (o.congestion_control) p['congestion-controller'] = o.congestion_control;
			if (o.udp_relay_mode) p['udp-relay-mode'] = o.udp_relay_mode;
		} else if (type === 'socks' || type === 'http') {
			p = { name, type: type === 'socks' ? 'socks5' : 'http', server: o.server, port: Number(o.server_port), username: o.username, password: o.password, tls: tlsEnabled, 'skip-cert-verify': !!tls.insecure, udp: type === 'socks' };
		}
		if (p) proxies.push(cleanObj(p));
	}
	return proxies.length ? proxies : null;
}

function convertXrayToClash(config) {
	const outs = Array.isArray(config?.outbounds) ? config.outbounds : [];
	const proxies = [];
	for (const o of outs) {
		const proto = o?.protocol;
		if (!['vless', 'vmess', 'trojan', 'shadowsocks'].includes(proto)) continue;
		const st = o.streamSettings || {};
		const net = st.network || 'tcp';
		const sec = st.security || 'none';
		const tlsLike = sec === 'tls' || sec === 'reality';
		const v = o.settings?.vnext?.[0];
		const user = v?.users?.[0];
		const srv = o.settings?.servers?.[0];
		const address = v?.address || srv?.address || o.server;
		const port = Number(v?.port || srv?.port || st.port);
		if (!address || !port) continue;
		const p = { name: String(o.tag || `${proto}-node`), type: proto === 'shadowsocks' ? 'ss' : proto, server: address, port, udp: true };
		if (proto === 'vless') {
			if (!user?.id) continue;
			p.uuid = user.id;
			if (user.flow) p.flow = user.flow;
		} else if (proto === 'vmess') {
			if (!user?.id) continue;
			p.uuid = user.id;
			p.alterId = Number(user.alterId) || 0;
			p.cipher = user.security || 'auto';
		} else if (proto === 'trojan') {
			p.password = srv?.password || user?.password || '';
		} else if (proto === 'shadowsocks') {
			if (!srv?.method) continue;
			p.cipher = srv.method;
			p.password = srv.password || '';
		}
		if (tlsLike || proto === 'trojan') {
			p.tls = true;
			const serverName = st.tlsSettings?.serverName || st.realitySettings?.serverName || address;
			if (proto === 'trojan') p.sni = serverName; else p.servername = serverName;
			if (st.tlsSettings?.allowInsecure) p['skip-cert-verify'] = true;
			if (st.tlsSettings?.fingerprint) p['client-fingerprint'] = st.tlsSettings.fingerprint;
			if (st.tlsSettings?.alpn) p.alpn = st.tlsSettings.alpn;
			if (sec === 'reality' && st.realitySettings) {
				const rs = st.realitySettings;
				const pubKey = Array.isArray(rs.publicKey) ? rs.publicKey[0] : rs.publicKey;
				const shortId = Array.isArray(rs.shortId) ? rs.shortId[0] : rs.shortId;
				p['reality-opts'] = cleanObj({ 'public-key': pubKey, 'short-id': shortId });
				if (!p['client-fingerprint']) p['client-fingerprint'] = rs.fingerprint || 'chrome';
			}
		}
		if (net === 'ws') {
			p.network = 'ws';
			p['ws-opts'] = cleanObj({ path: st.wsSettings?.path || '/', headers: st.wsSettings?.headers || undefined });
		} else if (net === 'grpc') {
			p.network = 'grpc';
			p['grpc-opts'] = { 'grpc-service-name': st.grpcSettings?.serviceName || '' };
		} else if (net === 'h2' || net === 'http') {
			p.network = 'h2';
			const host = st.httpSettings?.host || st.h2Settings?.host;
			p['h2-opts'] = cleanObj({ host: Array.isArray(host) ? host : (host ? [host] : undefined), path: st.httpSettings?.path || st.h2Settings?.path || '/' });
		} else if (net === 'tcp' && st.tcpSettings?.header?.type === 'http') {
			p.network = 'http';
			p['http-opts'] = cleanObj({ path: st.tcpSettings.header.request?.path, headers: st.tcpSettings.header.request?.headers });
		}
		proxies.push(cleanObj(p));
	}
	return proxies.length ? proxies : null;
}

function parseHostPortLoose(raw) {
	let s = String(raw || '').trim();
	if (!s) return null;
	if (s.startsWith('[')) {
		const end = s.indexOf(']');
		if (end < 0) return null;
		const host = s.slice(1, end);
		const rest = s.slice(end + 1);
		if (!rest.startsWith(':')) return null;
		const port = Number(rest.slice(1));
		if (!host || !Number.isInteger(port) || port <= 0 || port > 65535) return null;
		return { host, port };
	}
	const i = s.lastIndexOf(':');
	if (i <= 0) return null;
	const host = s.slice(0, i).trim();
	const port = Number(s.slice(i + 1).trim());
	if (!host || !Number.isInteger(port) || port <= 0 || port > 65535) return null;
	return { host, port };
}

function splitTopLevelCsv(value) {
	const out = [];
	let cur = '';
	let quote = '';
	let depth = 0;
	for (const ch of String(value || '')) {
		if (quote) {
			cur += ch;
			if (ch === quote) quote = '';
			continue;
		}
		if (ch === '"' || ch === "'") { quote = ch; cur += ch; continue; }
		if (ch === '(' || ch === '{') depth++;
		else if (ch === ')' || ch === '}') depth = Math.max(0, depth - 1);
		if (ch === ',' && depth === 0) { out.push(cur.trim()); cur = ''; }
		else cur += ch;
	}
	if (cur.trim()) out.push(cur.trim());
	return out;
}

function parseKeyVals(parts) {
	const kv = {};
	const positional = [];
	for (const raw of parts || []) {
		const p = String(raw || '').trim();
		if (!p) continue;
		const i = p.indexOf('=');
		if (i > 0) {
			const k = p.slice(0, i).trim().toLowerCase();
			let v = p.slice(i + 1).trim();
			if ((v.startsWith('"') && v.endsWith('"')) || (v.startsWith("'") && v.endsWith("'"))) v = v.slice(1, -1);
			kv[k] = v;
			const kc = k.replace(/[-_]/g, '');
			if (kc && kv[kc] === undefined) kv[kc] = v;
		} else {
			positional.push(p);
		}
	}
	return { kv, positional };
}

function boolParam(v, def = false) {
	if (v === undefined || v === null || v === '') return def;
	return /^(true|1|yes|on)$/i.test(String(v).trim());
}

const SURGE_LIKE_TYPES = {
	ss: 'ss', shadowsocks: 'ss', vmess: 'vmess', vless: 'vless', trojan: 'trojan',
	hysteria2: 'hysteria2', hy2: 'hysteria2', hysteria: 'hysteria', tuic: 'tuic',
	socks5: 'socks5', socks: 'socks5', http: 'http'
};

function buildClashProxyFromParams(type, name, host, port, kv, positional, fromQuanx) {
	const pick = (...keys) => {
		for (const k of keys) {
			const v = kv[k] !== undefined ? kv[k] : kv[k.replace(/[-_]/g, '')];
			if (v !== undefined && v !== null && String(v).trim() !== '') return String(v).trim();
		}
		return '';
	};
	const pos = Array.isArray(positional) ? positional.slice() : [];
	const obfsLower = pick('obfs', 'plugin', 'transport', 'network').toLowerCase();
	const tlsRaw = pick('tls', 'over-tls', 'tls-enabled');
	const tlsEnabled = boolParam(tlsRaw) || obfsLower === 'wss' || obfsLower === 'https';
	let network = '';
	const netRaw = pick('network', 'transport', 'type').toLowerCase();
	if (boolParam(pick('ws')) || obfsLower === 'ws' || obfsLower === 'wss' || obfsLower === 'websocket' || netRaw === 'ws' || netRaw === 'websocket') network = 'ws';
	else if (boolParam(pick('grpc')) || obfsLower === 'grpc' || netRaw === 'grpc') network = 'grpc';
	else if (obfsLower === 'http' || obfsLower === 'h2' || netRaw === 'h2' || netRaw === 'http') network = 'h2';
	const sni = pick('sni', 'tls-host', 'server-name', 'peer', 'servername') || (tlsEnabled ? host : '');
	let skipCert = false;
	if (!fromQuanx) skipCert = boolParam(pick('skip-cert-verify', 'skip-cert-verify'));
	if (pick('tls-verification').toLowerCase() === 'false') skipCert = true;
	if (pick('skip-cert-verify').toLowerCase() === 'true') skipCert = true;
	const alpnRaw = pick('alpn');
	const alpn = alpnRaw ? alpnRaw.split(',').map(x => x.trim()).filter(Boolean) : undefined;
	const fp = pick('fingerprint', 'fp', 'client-fingerprint');
	let wsHost = pick('ws-headers', 'headers', 'host', 'obfs-host');
	if (wsHost && /host\s*:/i.test(wsHost)) {
		const hm = wsHost.match(/host\s*:\s*([^;|,\s]+)/i);
		if (hm) wsHost = hm[1];
	}
	const wsPath = pick('ws-path', 'path', 'obfs-uri') || '/';
	const grpcService = pick('grpc-service-name', 'service-name', 'servicename');

	let proxy = { name: String(name || `${type}-${host}`), type, server: host, port, udp: true };
	if (!host || !Number.isInteger(port) || port <= 0 || port > 65535) return null;

	if (type === 'ss') {
		let cipher = pick('encrypt-method', 'method', 'cipher');
		let password = pick('password', 'passwd');
		if (!cipher) cipher = pos.shift() || '';
		if (!password) password = pos.shift() || '';
		if (!cipher) return null;
		proxy.cipher = cipher;
		proxy.password = password;
		const plugRaw = pick('plugin', 'obfs');
		if (plugRaw) {
			if (/^v2ray-plugin/i.test(plugRaw)) {
				proxy.plugin = 'v2ray-plugin';
				proxy['plugin-opts'] = cleanObj({ mode: pick('obfs-mode', 'mode') || 'websocket', tls: boolParam(pick('tls')), host: pick('obfs-host', 'host'), path: wsPath });
			} else if (/^(?:obfs|simple-obfs|http)/i.test(plugRaw)) {
				proxy.plugin = 'obfs';
				proxy['plugin-opts'] = cleanObj({ mode: pick('obfs-mode', 'mode') || (plugRaw === 'http' ? 'http' : 'http'), host: pick('obfs-host') });
			}
		}
	} else if (type === 'vmess') {
		const uuid = pick('username', 'uuid', 'id', 'user', 'password') || pos.shift() || '';
		if (!uuid) return null;
		proxy.uuid = uuid;
		proxy.alterId = Number(pick('alterid', 'alter-id', 'aid') || 0) || 0;
		proxy.cipher = pick('encrypt-method', 'method', 'security', 'cipher') || 'auto';
		proxy.tls = tlsEnabled;
		if (tlsEnabled) {
			proxy.servername = sni || host;
			if (skipCert) proxy['skip-cert-verify'] = true;
			if (fp) proxy['client-fingerprint'] = fp;
			if (alpn && alpn.length) proxy.alpn = alpn;
		}
	} else if (type === 'vless') {
		const uuid = pick('username', 'uuid', 'id', 'user', 'password') || pos.shift() || '';
		if (!uuid) return null;
		proxy.uuid = uuid;
		proxy.encryption = pick('encryption') || 'none';
		if (pick('flow')) proxy.flow = pick('flow');
		const pbk = pick('public-key', 'pbk');
		const sid = pick('short-id', 'sid');
		if (pbk) {
			proxy.tls = true;
			proxy.servername = sni || host;
			proxy['reality-opts'] = cleanObj({ 'public-key': pbk, 'short-id': sid });
			proxy['client-fingerprint'] = fp || 'chrome';
			if (skipCert) proxy['skip-cert-verify'] = true;
		} else {
			proxy.tls = tlsEnabled;
			if (tlsEnabled) {
				proxy.servername = sni || host;
				if (skipCert) proxy['skip-cert-verify'] = true;
				if (fp) proxy['client-fingerprint'] = fp;
				if (alpn && alpn.length) proxy.alpn = alpn;
			}
		}
	} else if (type === 'trojan') {
		const password = pick('password', 'passwd') || pos.shift() || '';
		if (!password) return null;
		proxy.password = password;
		proxy.sni = sni || host;
		if (skipCert) proxy['skip-cert-verify'] = true;
		if (fp) proxy['client-fingerprint'] = fp;
		if (alpn && alpn.length) proxy.alpn = alpn;
	} else if (type === 'hysteria2') {
		const password = pick('password', 'auth', 'auth-str') || pos.shift() || '';
		if (!password) return null;
		proxy.password = password;
		proxy.sni = sni || host;
		if (skipCert) proxy['skip-cert-verify'] = true;
		const obfsType = pick('obfs');
		if (obfsType) { proxy.obfs = obfsType; if (pick('obfs-password')) proxy['obfs-password'] = pick('obfs-password'); }
		if (alpn && alpn.length) proxy.alpn = alpn;
	} else if (type === 'hysteria') {
		proxy['auth-str'] = pick('auth-str', 'auth', 'password') || pos.shift() || '';
		proxy.sni = sni || host;
		if (skipCert) proxy['skip-cert-verify'] = true;
		if (pick('protocol')) proxy.protocol = pick('protocol');
		if (pick('obfs')) proxy.obfs = pick('obfs');
		const up = Number(pick('upmbps', 'up') || 0);
		const down = Number(pick('downmbps', 'down') || 0);
		if (up > 0) proxy.up = up;
		if (down > 0) proxy.down = down;
	} else if (type === 'tuic') {
		proxy.uuid = pick('uuid', 'username', 'user') || pos.shift() || '';
		proxy.password = pick('password', 'passwd') || pos.shift() || '';
		proxy.sni = sni || host;
		if (skipCert) proxy['skip-cert-verify'] = true;
		if (pick('congestion-controller', 'congestion_control')) proxy['congestion-controller'] = pick('congestion-controller', 'congestion_control');
		if (pick('udp-relay-mode', 'udp_relay_mode')) proxy['udp-relay-mode'] = pick('udp-relay-mode', 'udp_relay_mode');
		if (alpn && alpn.length) proxy.alpn = alpn;
	} else if (type === 'socks5' || type === 'http') {
		proxy.username = pick('username', 'user') || pos.shift() || '';
		proxy.password = pick('password', 'passwd') || pos.shift() || '';
		proxy.tls = tlsEnabled;
		if (skipCert) proxy['skip-cert-verify'] = true;
		proxy.udp = type === 'socks5';
	}

	if ((type === 'vmess' || type === 'vless' || type === 'trojan') && network) {
		if (network === 'ws') {
			proxy.network = 'ws';
			proxy['ws-opts'] = cleanObj({ path: wsPath, headers: wsHost ? { Host: wsHost } : undefined });
		} else if (network === 'grpc') {
			proxy.network = 'grpc';
			proxy['grpc-opts'] = { 'grpc-service-name': grpcService || '' };
		} else if (network === 'h2') {
			proxy.network = 'h2';
			proxy['h2-opts'] = cleanObj({ host: wsHost ? [wsHost] : undefined, path: wsPath });
		}
	}
	return cleanObj(proxy);
}

function parseQuanxLine(typeRaw, right) {
	const type = SURGE_LIKE_TYPES[typeRaw];
	if (!type) return null;
	const parts = splitTopLevelCsv(right);
	const hp = parseHostPortLoose(parts.shift() || '');
	if (!hp) return null;
	const { kv } = parseKeyVals(parts);
	const name = kv.tag || kv.name || `${type}-${hp.host}`;
	return buildClashProxyFromParams(type, name, hp.host, hp.port, kv, [], true);
}

function parseSurgeLikeLine(line, section) {
	const trimmed = String(line || '').trim();
	if (!trimmed || /^(?:#|\/\/|;)/.test(trimmed)) return null;
	if (/^(?:DIRECT|REJECT|REJECT-TINYGIF|REJECT-DROP|PASS|COMPATIBLE)\s*=/i.test(trimmed)) return null;
	const eq = trimmed.indexOf('=');
	if (eq <= 0) return null;
	const left = trimmed.slice(0, eq).trim();
	const right = trimmed.slice(eq + 1).trim();
	if (!left || !right) return null;
	const leftType = left.toLowerCase().replace(/\s+/g, '');
	const firstRight = splitTopLevelCsv(right)[0] || '';
	if (SURGE_LIKE_TYPES[leftType] && (section === 'server_local' || /^\[[^\]]+\]:\d+$/.test(firstRight) || /^[^,\s]+:\d+$/.test(firstRight))) {
		const qx = parseQuanxLine(leftType, right);
		if (qx) return qx;
	}
	const parts = splitTopLevelCsv(right);
	const proto = String(parts.shift() || '').toLowerCase().replace(/\s+/g, '');
	const type = SURGE_LIKE_TYPES[proto];
	if (!type) return null;
	let host = '';
	let port = 0;
	let rest = parts;
	if (parts.length >= 2 && /^\d+$/.test(parts[1].trim())) {
		host = parts[0].trim().replace(/^\[|\]$/g, '');
		port = Number(parts[1].trim());
		rest = parts.slice(2);
	} else {
		const hp = parseHostPortLoose(parts[0] || '');
		if (!hp) return null;
		host = hp.host;
		port = hp.port;
		rest = parts.slice(1);
	}
	if (!host || !Number.isInteger(port) || port <= 0 || port > 65535) return null;
	const { kv, positional } = parseKeyVals(rest);
	return buildClashProxyFromParams(type, left, host, port, kv, positional, false);
}

function parseSurgeLikeToClash(content) {
	const lines = String(content || '').replace(/^\uFEFF/, '').split(/\r?\n/);
	const proxies = [];
	let section = '';
	for (const raw of lines) {
		const line = raw.trim();
		if (!line) continue;
		const sec = line.match(/^\[([^\]]+)\]$/);
		if (sec) { section = sec[1].trim().toLowerCase(); continue; }
		if (section && !['proxy', 'proxies', 'server_local', 'server', 'servers'].includes(section)) continue;
		const p = parseSurgeLikeLine(line, section);
		if (p) proxies.push(p);
	}
	if (!proxies.length) return null;
	const seen = new Map();
	for (const p of proxies) {
		let base = p.name || 'node';
		let name = base;
		let idx = 2;
		while (seen.has(name)) { name = `${base} ${idx++}`; }
		seen.set(name, true);
		p.name = name;
	}
	return proxies;
}

function analyzeSubscriptionContent(rawContent, contentType = '') {
	const content = String(rawContent ?? '').replace(/^\uFEFF/, '').trim();
	if (!content) return { ok: false, format: '空响应', message: '订阅返回内容为空' };
	if (isHtmlErrorPage(content, contentType)) {
		const title = (content.match(/<title[^>]*>([^<]{0,80})<\/title>/i) || [])[1] || '';
		return {
			ok: false,
			format: 'HTML 网页',
			message: `返回的是网页而不是订阅${title ? `（标题：${title.trim()}）` : ''}，通常是链接失效、需要人机验证或被拦截`
		};
	}

	const json = parseJsonLoose(content);
	if (json && typeof json === 'object') {
		if (Array.isArray(json.proxies)) {
			return { ok: true, type: 'structured', data: content, format: 'Clash JSON', nodeCount: json.proxies.length };
		}
		if (Array.isArray(json.outbounds)) {
			const hasSingboxType = json.outbounds.some(o => o && typeof o.type === 'string');
			let proxies = hasSingboxType ? convertSingboxToClash(json) : null;
			let format = hasSingboxType ? 'Sing-box JSON' : 'Xray JSON';
			if ((!proxies || !proxies.length) && json.outbounds.some(o => o && typeof o.protocol === 'string')) {
				proxies = convertXrayToClash(json);
				format = 'Xray JSON';
			}
			if (proxies && proxies.length) {
				return { ok: true, type: 'structured', data: JSON.stringify({ proxies }), format, nodeCount: proxies.length };
			}
			return { ok: false, format: 'JSON 配置', message: '识别为 Sing-box/Xray 配置，但没有找到可转换的代理节点（可能只包含直连/选择器，或使用了暂不支持的协议）' };
		}
		const sip = convertSip008ToClash(json);
		if (sip && sip.length) {
			return { ok: true, type: 'structured', data: JSON.stringify({ proxies: sip }), format: 'SIP008 JSON', nodeCount: sip.length };
		}
		const errMsg = json.error || json.message || json.msg;
		return { ok: false, format: 'JSON', message: `JSON 内容中没有找到节点${errMsg ? `（接口提示：${String(errMsg).slice(0, 100)}）` : ''}` };
	}

	const hasTopProxiesKey = /(^|\n)proxies\s*:/m.test(content);
	const hasProxyProvidersKey = /(^|\n)proxy-providers\s*:/m.test(content);
	if (hasProxyProvidersKey && !hasTopProxiesKey) {
		return { ok: false, format: 'Clash 配置', message: '该 Clash 配置只引用远程 proxy-providers，没有内嵌 proxies，为避免不受控的远程请求已拒绝解析' };
	}
	if (detectClashYaml(content)) {
		const n = countClashYamlProxies(content);
		if (n === 0 && hasProxyProvidersKey) {
			return { ok: false, format: 'Clash 配置', message: '该 Clash 配置只引用远程 proxy-providers，没有内嵌 proxies，无法直接聚合' };
		}
		if (n > 5000) {
			return { ok: false, format: 'Clash YAML', message: `Clash YAML 节点数量过多（${n}），超过 5000 个安全上限` };
		}
		if (n === 0) {
			return { ok: false, format: 'Clash YAML', message: 'Clash YAML 中没有找到可用 proxies 节点' };
		}
		return { ok: true, type: 'structured', data: content, format: 'Clash YAML', nodeCount: n };
	}

	const uris = extractNodeUris(content);
	if (uris.length) {
		return { ok: true, type: 'uri', data: uris.join('\n'), format: '明文节点列表', nodeCount: uris.length };
	}

	if (looksLikeLooseBase64(content)) {
		const decoded = decodeBase64ToText(content);
		if (decoded && decoded.trim() && decoded.trim() !== content) {
			const sub = analyzeSubscriptionContent(decoded, '');
			if (sub.ok) return { ...sub, format: 'Base64 → ' + sub.format };
			return { ok: false, format: 'Base64', message: `Base64 解码后仍未识别到节点${sub.message ? `（${sub.message}）` : ''}` };
		}
		return { ok: false, format: 'Base64', message: 'Base64 解码失败' };
	}

	if (/(^|\n)\s*\[(?:Proxy|proxies|Proxy Group|server_local)\]/i.test(content) || /(^|\n)\s*[^#\n=]+=\s*(?:ss|vmess|trojan|vless|hysteria2|shadowsocks|socks5|http)\s*,/i.test(content) || /(^|\n)\s*(?:shadowsocks|ss|vmess|vless|trojan|hysteria2|hy2|socks5)\s*=\s*[^,\n]+:\d+/i.test(content)) {
		const proxies = parseSurgeLikeToClash(content);
		if (proxies && proxies.length) {
			return { ok: true, type: 'structured', data: JSON.stringify({ proxies }), format: 'Surge/Loon/QuanX 文本', nodeCount: proxies.length };
		}
		return { ok: false, format: 'Surge/QuanX/Loon 文本', message: '检测到 Surge/Quantumult X/Loon 文本订阅，但未能解析出节点（可能使用了暂不支持的协议或格式）' };
	}

	return { ok: false, format: '未知格式', message: '无法识别为 Clash、Base64、明文节点列表、Sing-box、Xray、SIP008 或 Surge/Loon/QuanX 文本' };
}

const subFetchInflight = new Map();

async function readResponseTextLimited(resp, maxBytes) {
	const lenHeader = Number(resp.headers.get('content-length') || 0);
	if (lenHeader > maxBytes) {
		try { if (resp.body && resp.body.cancel) await resp.body.cancel(); } catch (_) {}
		return { ok: false, code: 'TOO_LARGE', error: `响应过大（${Math.round(lenHeader / 1024)} KB）` };
	}
	if (!resp.body || typeof resp.body.getReader !== 'function') {
		const buf = await resp.arrayBuffer();
		if (buf.byteLength > maxBytes) return { ok: false, code: 'TOO_LARGE', error: `响应过大（${Math.round(buf.byteLength / 1024)} KB）` };
		return { ok: true, text: new TextDecoder('utf-8').decode(buf) };
	}
	const reader = resp.body.getReader();
	const chunks = [];
	let total = 0;
	try {
		while (true) {
			const { done, value } = await reader.read();
			if (done) break;
			total += value.byteLength;
			if (total > maxBytes) {
				try { await reader.cancel(); } catch (_) {}
				return { ok: false, code: 'TOO_LARGE', error: `响应过大（超过 ${Math.round(maxBytes / 1024)} KB 限制）` };
			}
			chunks.push(value);
		}
	} finally {
		try { reader.releaseLock(); } catch (_) {}
	}
	const merged = new Uint8Array(total);
	let offset = 0;
	for (const c of chunks) { merged.set(c, offset); offset += c.byteLength; }
	return { ok: true, text: new TextDecoder('utf-8').decode(merged) };
}

function classifyHttpFailure(resp) {
	const status = Number(resp.status) || 0;
	const retryAfter = resp.headers.get('retry-after') || '';
	const statusText = resp.statusText ? ' ' + resp.statusText : '';
	const base = { code: `HTTP ${status}`, error: `HTTP ${status}${statusText}` };
	if (status === 429) return { ...base, failureKind: 'RATE_LIMIT', retryAfter, stopProfiles: true, stopRelay: true };
	if (status === 401) return { ...base, failureKind: 'AUTH', stopProfiles: true, stopRelay: true };
	if (status === 403) return { ...base, failureKind: 'AUTH', stopProfiles: false, stopRelay: false };
	if (status === 404 || status === 410) return { ...base, failureKind: 'DEAD', stopProfiles: true, stopRelay: true };
	if (status === 451) return { ...base, failureKind: 'BLOCKED', stopProfiles: true, stopRelay: true };
	if (status >= 500) return { ...base, failureKind: 'SERVER', stopProfiles: true, stopRelay: false };
	return { ...base, failureKind: 'HTTP', stopProfiles: false, stopRelay: false };
}

async function fetchSubscriptionText(targetUrl, profile, deadlineAt) {
	const cacheKey = `${targetUrl}\n${profile.label}\n${JSON.stringify(profile.headers)}`;
	if (subFetchInflight.has(cacheKey)) return subFetchInflight.get(cacheKey);
	const task = (async () => {
		const remaining = deadlineAt ? deadlineAt - Date.now() : SUB_FETCH_TIMEOUT_MS;
		if (remaining <= 50) return { ok: false, code: 'TIMEOUT', error: '整次订阅抓取超时预算已用尽', failureKind: 'TIMEOUT' };
		const timeoutMs = Math.min(SUB_FETCH_TIMEOUT_MS, remaining);
		const controller = new AbortController();
		const timer = setTimeout(() => controller.abort(), timeoutMs);
		try {
			const resp = await fetch(targetUrl, {
				method: 'GET',
				redirect: 'follow',
				headers: profile.headers,
				signal: controller.signal,
			});
			if (!resp.ok) return classifyHttpFailure(resp);
			const ct = resp.headers.get('content-type') || '';
			const body = await readResponseTextLimited(resp, MAX_SUB_BYTES);
			if (!body.ok) return { ...body, failureKind: 'TOO_LARGE' };
			return { ok: true, contentType: ct, text: body.text };
		} catch (e) {
			const isTimeout = !!(e && (e.name === 'AbortError' || e.name === 'TimeoutError'));
			const msg = isTimeout
				? `请求超时（${Math.round(timeoutMs / 1000)} 秒）`
				: (e && e.message ? e.message : '网络请求失败');
			return { ok: false, code: isTimeout ? 'TIMEOUT' : 'NETWORK', error: msg, failureKind: isTimeout ? 'TIMEOUT' : 'NETWORK' };
		} finally {
			clearTimeout(timer);
		}
	})();
	subFetchInflight.set(cacheKey, task);
	try {
		return await task;
	} finally {
		if (subFetchInflight.get(cacheKey) === task) subFetchInflight.delete(cacheKey);
	}
}

async function hmacSha256Hex(secret, message) {
	const enc = new TextEncoder();
	const key = await crypto.subtle.importKey('raw', enc.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
	const sig = await crypto.subtle.sign('HMAC', key, enc.encode(message));
	return Array.from(new Uint8Array(sig)).map(b => b.toString(16).padStart(2, '0')).join('');
}

async function fetchSubscriptionTextViaRelay(targetUrl, profile, relay, deadlineAt) {
	if (!relay || !relay.url || !relay.secret) return { ok: false, error: '未配置VPS中转', failureKind: 'NO_RELAY' };
	const remaining = deadlineAt ? deadlineAt - Date.now() : RELAY_FETCH_TIMEOUT_MS;
	if (remaining <= 50) return { ok: false, code: 'TIMEOUT', error: '整次订阅抓取超时预算已用尽', failureKind: 'TIMEOUT' };
	const timeoutMs = Math.min(RELAY_FETCH_TIMEOUT_MS, remaining);
	const controller = new AbortController();
	const timer = setTimeout(() => controller.abort(), timeoutMs);
	try {
		const body = JSON.stringify({ url: targetUrl, headers: profile.headers });
		const ts = String(Math.floor(Date.now() / 1000));
		const nonceBytes = crypto.getRandomValues(new Uint8Array(16));
		const nonce = Array.from(nonceBytes).map(b => b.toString(16).padStart(2, '0')).join('');
		const sig = await hmacSha256Hex(relay.secret, `${ts}\n${body}`);
		const sigV2 = await hmacSha256Hex(relay.secret, `${ts}\n${nonce}\n${body}`);
		const resp = await fetch(relay.url, {
			method: 'POST',
			headers: {
				'Content-Type': 'application/json',
				'X-Relay-Ts': ts,
				'X-Relay-Sig': sig,
				'X-Relay-Nonce': nonce,
				'X-Relay-Sig-V2': sigV2,
			},
			body,
			signal: controller.signal,
		});
		if (!resp.ok) return { ok: false, code: `RELAY_HTTP ${resp.status}`, error: `中转 HTTP ${resp.status}`, failureKind: 'RELAY_HTTP' };
		const raw = await readResponseTextLimited(resp, MAX_SUB_BYTES + 512 * 1024);
		if (!raw.ok) return { ok: false, code: raw.code, error: '中转响应过大', failureKind: 'TOO_LARGE' };
		let data = null;
		try { data = JSON.parse(raw.text); } catch (_) {}
		if (!data) return { ok: false, error: '中转返回内容无效', failureKind: 'RELAY_PARSE' };
		if (!data.ok) {
			const upstreamStatus = Number(data.upstream_status || 0);
			const statusMap = { 401: 'AUTH', 403: 'AUTH', 404: 'DEAD', 410: 'DEAD', 429: 'RATE_LIMIT', 451: 'BLOCKED' };
			const detail = data.error || (upstreamStatus ? `HTTP ${upstreamStatus}` : '抓取失败');
			return {
				ok: false,
				code: upstreamStatus ? `HTTP ${upstreamStatus}` : 'RELAY_FAILED',
				error: `中转失败：${detail}`,
				failureKind: statusMap[upstreamStatus] || (upstreamStatus >= 500 ? 'SERVER' : 'RELAY_FAILED'),
				stopProfiles: upstreamStatus === 404 || upstreamStatus === 410 || upstreamStatus === 401 || upstreamStatus === 429 || upstreamStatus === 451,
				stopRelay: upstreamStatus === 404 || upstreamStatus === 410 || upstreamStatus === 401 || upstreamStatus === 429 || upstreamStatus === 451
			};
		}
		const text = String(data.text || '');
		if (new TextEncoder().encode(text).byteLength > MAX_SUB_BYTES) return { ok: false, code: 'TOO_LARGE', error: '中转响应过大', failureKind: 'TOO_LARGE' };
		return { ok: true, contentType: data.content_type || '', text, via: 'relay' };
	} catch (e) {
		const isTimeout = !!(e && (e.name === 'AbortError' || e.name === 'TimeoutError'));
		const msg = isTimeout
			? `中转请求超时（${Math.round(timeoutMs / 1000)} 秒）`
			: (e && e.message ? e.message : '中转网络请求失败');
		return { ok: false, code: isTimeout ? 'TIMEOUT' : 'NETWORK', error: msg, failureKind: isTimeout ? 'TIMEOUT' : 'NETWORK' };
	} finally {
		clearTimeout(timer);
	}
}

function safeHostFromUrl(u) {
	try { return new URL(u).hostname; } catch (_) { return '无效链接'; }
}

function inferDirectFailureReason(code, message) {
	const c = String(code || '').toUpperCase();
	const m = String(message || '').toLowerCase();
	if (/^HTTP 401\b/.test(c) || /^HTTP 403\b/.test(c)) return '目标站点拒绝访问，可能限制了 Cloudflare 出口 IP、地区访问或要求鉴权';
	if (/^HTTP 404\b/.test(c) || /^HTTP 410\b/.test(c)) return '订阅地址不存在或已失效';
	if (/^HTTP 429\b/.test(c)) return '目标站点限流（请求过于频繁）';
	if (/^HTTP 451\b/.test(c)) return '目标站点因地区或合规原因拒绝访问';
	if (/^HTTP 5\d\d\b/.test(c)) return '目标站点返回服务端错误，或 Cloudflare 回源失败';
	if (c === 'TIMEOUT' || m.includes('timeout') || m.includes('超时')) return '直连请求超时：目标站点响应慢、链路不稳定或连接被阻断';
	if (c === 'TOO_LARGE') return '订阅响应超过大小限制，可能是返回了错误页面或节点数量过大';
	if (c === 'PARSE') return '已收到响应但无法解析为节点订阅：可能返回了错误页面、格式不支持或链接需要鉴权';
	if (m.includes('ssl') || m.includes('tls') || m.includes('certificate') || m.includes('证书')) return 'TLS/证书握手失败：证书无效、域名不匹配或链路被拦截';
	if (m.includes('dns') || m.includes('enotfound') || m.includes('resolve')) return '域名解析失败：无法解析目标域名';
	if (c === 'NETWORK') return 'Cloudflare 出口无法连接目标站点：可能被目标站点防火墙阻断、链路异常或订阅地址不可达';
	return '直连请求失败：可能被目标站点风控拦截、链路不可达或订阅地址失效';
}

async function readSourceFetchMode(env, sourceKey) {
	if (!env || !env.KV) return null;
	try {
		const raw = await env.KV.get(SOURCE_FETCH_MODE_KV_PREFIX + sourceKey);
		if (!raw) return null;
		const obj = JSON.parse(raw);
		if (!obj || typeof obj !== 'object') return null;
		return {
			prefer: obj.prefer === 'relay' ? 'relay' : 'direct',
			lastDirectProbe: Number(obj.lastDirectProbe) || 0,
			updatedAt: Number(obj.updatedAt) || 0
		};
	} catch (_) { return null; }
}

async function writeSourceFetchMode(env, sourceKey, state) {
	if (!env || !env.KV) return;
	try {
		await env.KV.put(SOURCE_FETCH_MODE_KV_PREFIX + sourceKey, JSON.stringify({
			prefer: state.prefer === 'relay' ? 'relay' : 'direct',
			lastDirectProbe: Number(state.lastDirectProbe) || Date.now(),
			updatedAt: Date.now()
		}), { expirationTtl: 14 * 24 * 60 * 60 });
	} catch (_) {}
}

async function trySubscriptionTransport(apiUrl, fetchOne, deadlineAt) {
	let lastFormat = '';
	let lastCode = 'NETWORK';
	let lastMessage = '请求失败';
	let lastFailure = { failureKind: 'NETWORK' };
	let attempts = 0;
	for (let attempt = 0; attempt < SUB_FETCH_PROFILES.length; attempt++) {
		attempts = attempt + 1;
		const r = await fetchOne(apiUrl, SUB_FETCH_PROFILES[attempt], deadlineAt);
		if (!r.ok) {
			lastFormat = '网络请求';
			lastCode = r.code || 'NETWORK';
			lastMessage = r.error || '请求失败';
			lastFailure = r;
			if (r.stopProfiles) break;
			continue;
		}
		const analysis = analyzeSubscriptionContent(r.text, r.contentType);
		lastFormat = analysis.format || lastFormat;
		if (analysis.ok) {
			return { ok: true, analysis, attempts, via: r.via || 'direct' };
		}
		lastCode = 'PARSE';
		lastMessage = analysis.message || '无法解析返回内容';
		lastFailure = { code: 'PARSE', failureKind: 'PARSE' };
	}
	return { ok: false, code: lastCode, error: lastMessage, failure: lastFailure, format: lastFormat, attempts };
}

async function getSubscriptionSource(apiUrl, relay, options) {
	const host = safeHostFromUrl(apiUrl);
	const opts = options || {};
	const env = opts.env || null;
	const now = Date.now();
	const deadlineAt = Number(opts.deadlineAt) > 0 ? Number(opts.deadlineAt) : now + SUB_TOTAL_TIMEOUT_MS;
	const sourceKey = sourceKeyFromUrl(apiUrl);
	const hasRelay = !!(relay && relay.url && relay.secret);
	const mode = env ? await readSourceFetchMode(env, sourceKey) : null;
	let relayWasTried = false;
	let relayFirstFailure = '';
	let preferRelay = !!(hasRelay && mode && mode.prefer === 'relay' && (now - (mode.lastDirectProbe || 0) < SOURCE_RELAY_PREFER_MS));

	if (preferRelay) {
		relayWasTried = true;
		const relayAttempt = await trySubscriptionTransport(apiUrl, (u, p, d) => fetchSubscriptionTextViaRelay(u, p, relay, d), deadlineAt);
		if (relayAttempt.ok) {
			return {
				ok: true, host, url: apiUrl, type: relayAttempt.analysis.type, data: relayAttempt.analysis.data,
				format: relayAttempt.analysis.format, nodeCount: relayAttempt.analysis.nodeCount || 0,
				attempt: relayAttempt.attempts, via: 'relay', message: '近期仅中转可用，已优先使用VPS中转'
			};
		}
		relayFirstFailure = relayAttempt.error || '中转失败';
	}

	const directAttempt = await trySubscriptionTransport(apiUrl, (u, p, d) => fetchSubscriptionText(u, p, d), deadlineAt);
	if (directAttempt.ok) {
		if (!mode || mode.prefer !== 'direct') {
			await writeSourceFetchMode(env, sourceKey, { prefer: 'direct', lastDirectProbe: now });
		}
		return {
			ok: true, host, url: apiUrl, type: directAttempt.analysis.type, data: directAttempt.analysis.data,
			format: directAttempt.analysis.format, nodeCount: directAttempt.analysis.nodeCount || 0,
			attempt: directAttempt.attempts, via: 'direct'
		};
	}

	const directCode = directAttempt.code || 'NETWORK';
	const directError = directAttempt.error || '直连失败';
	const directReason = inferDirectFailureReason(directCode, directError);
	const stopRelay = !!(directAttempt.failure && directAttempt.failure.stopRelay);
	let relayMessage = relayFirstFailure;
	if (hasRelay && !relayWasTried && !stopRelay) {
		const relayAttempt = await trySubscriptionTransport(apiUrl, (u, p, d) => fetchSubscriptionTextViaRelay(u, p, relay, d), deadlineAt);
		if (relayAttempt.ok) {
			await writeSourceFetchMode(env, sourceKey, { prefer: 'relay', lastDirectProbe: now });
			return {
				ok: true, host, url: apiUrl, type: relayAttempt.analysis.type, data: relayAttempt.analysis.data,
				format: relayAttempt.analysis.format, nodeCount: relayAttempt.analysis.nodeCount || 0,
				attempt: relayAttempt.attempts, via: 'relay', message: '直连失败，已走VPS中转',
				directCode, directError, directReason
			};
		}
		relayMessage = relayAttempt.error || '中转返回内容无法解析';
	} else if (hasRelay && preferRelay) {
		// 定期直连探测仍失败：保持优先中转，并刷新下次探测时间
		await writeSourceFetchMode(env, sourceKey, { prefer: 'relay', lastDirectProbe: now });
	} else if (!relayMessage && !hasRelay) {
		relayMessage = '';
	}
	const directPart = `直连失败（${directCode}）：${directError}（推断：${directReason}）`;
	const combined = relayMessage ? `${directPart}；VPS中转：${relayMessage}` : directPart;
	return {
		ok: false, host, url: apiUrl, format: directAttempt.format || '未知', nodeCount: 0,
		message: combined, directCode, directError, directReason, relayError: relayMessage
	};
}

function countSubscriptionSourceNodes(src) {
	if (!src || !src.ok) return 0;
	if (src.type === 'uri') return String(src.data || '').split('\n').map(x => x.trim()).filter(Boolean).length;
	if (src.type === 'structured') {
		const n = extractStructuredNodeNames(src.data).length;
		return n || Number(src.nodeCount) || 0;
	}
	return Number(src.nodeCount) || 0;
}

function subscriptionSourceNodeNames(src) {
	if (!src || !src.ok) return [];
	if (src.type === 'uri') return String(src.data || '').split('\n').map(x => x.trim()).filter(Boolean).map(extractUriNodeName).filter(Boolean);
	if (src.type === 'structured') return extractStructuredNodeNames(src.data);
	return [];
}

async function mapWithConcurrency(items, limit, worker) {
	const list = Array.isArray(items) ? items : [];
	const concurrency = Math.max(1, Math.min(Number(limit) || 1, list.length || 1));
	const results = new Array(list.length);
	let nextIndex = 0;
	async function runner() {
		while (true) {
			const i = nextIndex++;
			if (i >= list.length) return;
			results[i] = await worker(list[i], i);
		}
	}
	await Promise.all(Array.from({ length: concurrency }, () => runner()));
	return results;
}

async function getSUB(api, filterOptions) {
	const list = [...new Set((api || []).map(x => String(x || '').trim()).filter(Boolean))];
	const result = { structured: [], uriLines: [], rawUrls: list, diagnostics: [], sourceNodes: 0, perSource: [] };
	if (!list.length) return result;
	const opts = filterOptions || {};
	const globalPref = opts.globalPref || { all: true, selected: null };
	const sourcePrefs = opts.sourcePrefs || {};
	const relay = opts.relay || { url: '', secret: '' };
	const env = opts.env || null;
	const deadlineAt = Date.now() + SUB_TOTAL_TIMEOUT_MS;
	const concurrency = Math.max(1, Math.min(8, Number(env && env.SUB_FETCH_CONCURRENCY) || SUB_FETCH_CONCURRENCY_DEFAULT));
	const sources = await mapWithConcurrency(list, concurrency, u => getSubscriptionSource(u, relay, { env, deadlineAt }));
	for (const src of sources) {
		const info = sourceDomainInfo(src.url);
		const key = info.key;
		const saved = sourcePrefs && sourcePrefs[key];
		const alias = (saved && saved.alias) || info.defaultAlias || key;
		const rawNodeCount = countSubscriptionSourceNodes(src);
		const ok = !!src.ok;
		let filteredData = src.data;
		let keptNodes = rawNodeCount;
		if (ok) {
			const pref = saved || globalPref;
			if (pref && !pref.all && pref.selected) {
				if (src.type === 'structured') {
					const f = filterStructuredEntryByRegions(src.data, pref.selected);
					if (f === null || f === '') {
						filteredData = '';
						keptNodes = 0;
					} else {
						const changed = f !== src.data;
						filteredData = f;
						keptNodes = changed ? extractStructuredNodeNames(f).length : rawNodeCount;
					}
				} else if (src.type === 'uri') {
					const lines = String(src.data || '').split('\n').map(x => x.trim()).filter(Boolean);
					const kept = lines.filter(line => pref.selected.has(detectRegion(extractUriNodeName(line))));
					filteredData = kept.join('\n');
					keptNodes = kept.length;
				}
			}
		}
		const applyAlias = opts.applyAlias !== false;
		if (ok && applyAlias && keptNodes > 0 && filteredData) {
			if (src.type === 'structured') {
				filteredData = renameStructuredEntryWithAlias(filteredData, alias);
			} else if (src.type === 'uri') {
				filteredData = String(filteredData).split('\n').map(x => x.trim()).filter(Boolean).map(line => renameUriNodeWithAlias(line, alias)).join('\n');
			}
		}
		if (ok && src.type === 'structured' && filteredData) {
			filteredData = stripStructuredProxiesOnly(filteredData);
		}
		const diag = {
			key, alias, defaultAlias: info.defaultAlias, host: src.host, ok,
			format: src.format || '', nodeCount: rawNodeCount, keptNodes,
			sourceFiltered: !!(saved && !saved.all), message: src.message || '',
			via: src.via || 'direct',
			directCode: src.directCode || '', directError: src.directError || '',
			directReason: src.directReason || '', relayError: src.relayError || ''
		};
		result.diagnostics.push(diag);
		result.perSource.push({ ...diag, url: src.url, type: src.type, data: filteredData, rawData: src.data });
		if (!ok || keptNodes === 0 || filteredData === '' || filteredData == null) continue;
		result.sourceNodes += keptNodes;
		if (src.type === 'structured') result.structured.push(filteredData);
		else if (src.type === 'uri') result.uriLines.push(...String(filteredData).split('\n').map(x => x.trim()).filter(Boolean));
	}
	return result;
}

function formatUriHost(host) {
	const h = String(host || '');
	return h.includes(':') && !h.startsWith('[') ? `[${h}]` : h;
}

function uriQuery(params) {
	const parts = [];
	for (const [k, v] of Object.entries(params || {})) {
		if (v === undefined || v === null || v === '') continue;
		parts.push(`${encodeURIComponent(k)}=${encodeURIComponent(String(v))}`);
	}
	return parts.length ? '?' + parts.join('&') : '';
}

function singboxOutboundToUri(o) {
	if (!o || !o.server || !o.server_port) return null;
	const type = o.type;
	const server = formatUriHost(o.server);
	const port = Number(o.server_port);
	const name = encodeURIComponent(String(o.tag || `${type}-${o.server}`));
	const t = o.transport || {};
	let net = 'tcp', host = '', path = '', serviceName = '';
	const headerHost = t.headers && (t.headers.Host || t.headers.host || '');
	if (t.type === 'ws') {
		net = 'ws'; host = headerHost || ''; path = t.path || '/';
	} else if (t.type === 'grpc') {
		net = 'grpc'; serviceName = t.service_name || '';
	} else if (t.type === 'http') {
		net = 'h2'; host = Array.isArray(t.host) ? (t.host[0] || '') : (t.host || ''); path = t.path || '/';
	} else if (t.type === 'httpupgrade') {
		net = 'httpupgrade'; host = headerHost || ''; path = t.path || '/';
	}
	const tls = o.tls || {};
	const alpn = Array.isArray(tls.alpn) && tls.alpn.length ? tls.alpn.join(',') : undefined;
	if (type === 'vless') {
		const q = {
			encryption: 'none',
			security: tls.enabled ? (tls.reality && tls.reality.enabled ? 'reality' : 'tls') : 'none',
			sni: tls.server_name || undefined,
			fp: tls.utls?.fingerprint || undefined,
			pbk: tls.reality?.public_key || undefined,
			sid: tls.reality?.short_id || undefined,
			type: net !== 'tcp' ? net : undefined,
			host: host || undefined,
			path: path || undefined,
			serviceName: serviceName || undefined,
			flow: o.flow || undefined,
			allowInsecure: tls.insecure ? '1' : undefined,
			alpn,
		};
		return `vless://${encodeURIComponent(o.uuid || '')}@${server}:${port}${uriQuery(q)}#${name}`;
	}
	if (type === 'vmess') {
		const obj = {
			v: '2', ps: o.tag || 'vmess', add: o.server, port: String(port), id: o.uuid || '',
			aid: String(o.alter_id || 0), scy: o.security || 'auto', net,
			type: 'none', host: host || '', path: path || serviceName || '',
			tls: tls.enabled ? 'tls' : '', sni: tls.server_name || '', alpn: alpn || '',
			fp: tls.utls?.fingerprint || '',
		};
		return 'vmess://' + utf8ToBase64(JSON.stringify(obj));
	}
	if (type === 'trojan') {
		const q = {
			security: 'tls', sni: tls.server_name || undefined, type: net !== 'tcp' ? net : undefined,
			host: host || undefined, path: path || undefined, serviceName: serviceName || undefined,
			allowInsecure: tls.insecure ? '1' : undefined, alpn, fp: tls.utls?.fingerprint || undefined,
		};
		return `trojan://${encodeURIComponent(o.password || '')}@${server}:${port}${uriQuery(q)}#${name}`;
	}
	if (type === 'shadowsocks') {
		const userinfo = utf8ToBase64(`${o.method || ''}:${o.password || ''}`);
		let pluginParam = '';
		if (o.plugin) {
			const raw = `${o.plugin}${o.plugin_opts ? ';' + o.plugin_opts : ''}`;
			pluginParam = '/?plugin=' + encodeURIComponent(raw);
		}
		return `ss://${userinfo}@${server}:${port}${pluginParam}#${name}`;
	}
	if (type === 'hysteria2') {
		const q = {
			sni: tls.server_name || undefined, insecure: tls.insecure ? '1' : undefined,
			obfs: o.obfs?.type || undefined, 'obfs-password': o.obfs?.password || undefined,
			alpn, pinSHA256: tls.certificate_public_key_sha256 || undefined,
		};
		return `hysteria2://${encodeURIComponent(o.password || '')}@${server}:${port}${uriQuery(q)}#${name}`;
	}
	if (type === 'tuic') {
		const q = {
			sni: tls.server_name || undefined, alpn,
			congestion_control: o.congestion_control || undefined,
			udp_relay_mode: o.udp_relay_mode || undefined,
			allow_insecure: tls.insecure ? '1' : undefined,
		};
		return `tuic://${encodeURIComponent(o.uuid || '')}:${encodeURIComponent(o.password || '')}@${server}:${port}${uriQuery(q)}#${name}`;
	}
	if (type === 'hysteria') {
		const q = {
			auth: o.auth_str || undefined, peer: tls.server_name || undefined,
			insecure: tls.insecure ? '1' : undefined, upmbps: o.up_mbps || undefined,
			downmbps: o.down_mbps || undefined, obfs: o.obfs || undefined,
		};
		return `hysteria://${server}:${port}${uriQuery(q)}#${name}`;
	}
	if (type === 'socks' || type === 'http') {
		const auth = o.username ? `${encodeURIComponent(o.username)}:${encodeURIComponent(o.password || '')}@` : '';
		return `${type === 'socks' ? 'socks5' : 'http'}://${auth}${server}:${port}#${name}`;
	}
	return null;
}

function singboxConfigToUris(config) {
	const outs = Array.isArray(config?.outbounds) ? config.outbounds : [];
	const uris = [];
	const skipped = [];
	for (const o of outs) {
		if (!o || typeof o !== 'object') continue;
		if (!['vless', 'vmess', 'trojan', 'shadowsocks', 'hysteria2', 'hysteria', 'tuic', 'socks', 'http'].includes(o.type)) continue;
		if (!o.server || !o.server_port) continue;
		const uri = singboxOutboundToUri(o);
		if (uri) uris.push(uri); else skipped.push(o.type);
	}
	return { uris, skipped };
}

async function convertStructuredToUris(env, structuredData, baseParams) {
	let sgResp;
	if (structuredData.length === 1) {
		sgResp = await callSubApi(env, { target: 'singbox', ...baseParams, data: [structuredData[0]] });
	} else {
		const merged = await callSubApi(env, { target: 'clash', ...baseParams, data: structuredData });
		if (!merged.ok) return { ok: false, status: merged.status, text: merged.text, uris: [] };
		sgResp = await callSubApi(env, { target: 'singbox', ...baseParams, data: [merged.text] });
	}
	if (!sgResp.ok) return { ok: false, status: sgResp.status, text: sgResp.text, uris: [] };
	let config;
	try { config = JSON.parse(sgResp.text); } catch (_) {
		return { ok: false, status: 502, text: JSON.stringify({ error: 'SUBAPI 返回的 Sing-box 配置不是有效 JSON' }), uris: [] };
	}
	const converted = singboxConfigToUris(config);
	if (!converted.uris.length) {
		return { ok: false, status: 502, text: JSON.stringify({ error: 'SUBAPI 转换结果中没有可还原为节点链接的节点' }), uris: [] };
	}
	return { ok: true, status: 200, text: '', uris: converted.uris, skipped: converted.skipped };
}

const DIAG_COOLDOWN_MS = 30000;
const DIAG_COOLDOWN_KV_KEY = 'DIAG_LAST_RUN.txt';
let diagMemoryLastAt = 0;
let diagInFlight = false;

async function beginDiagCooldown(env) {
	if (diagInFlight) return { allowed: false, retryAfter: 30 };
	const now = Date.now();
	let lastAt = diagMemoryLastAt;
	if (env && env.KV) {
		try {
			const raw = await env.KV.get(DIAG_COOLDOWN_KV_KEY);
			const v = Number(raw || 0);
			if (Number.isFinite(v) && v > lastAt) lastAt = v;
		} catch (_) {}
	}
	if (diagInFlight) return { allowed: false, retryAfter: 30 };
	const elapsed = now - lastAt;
	if (lastAt > 0 && elapsed < DIAG_COOLDOWN_MS) {
		return { allowed: false, retryAfter: Math.max(1, Math.ceil((DIAG_COOLDOWN_MS - elapsed) / 1000)) };
	}
	diagMemoryLastAt = now;
	diagInFlight = true;
	if (env && env.KV) {
		try { await env.KV.put(DIAG_COOLDOWN_KV_KEY, String(now)); } catch (_) {}
	}
	return { allowed: true, retryAfter: 0 };
}

async function handleDiagnostics(env, relay) {
	const headers = { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' };
	const gate = await beginDiagCooldown(env);
	if (!gate.allowed) {
		return new Response(JSON.stringify({
			ok: false,
			error: '检测订阅源过于频繁，请等待 ' + gate.retryAfter + ' 秒后再试',
			retryAfter: gate.retryAfter,
			cooldownSeconds: 30
		}), { status: 429, headers });
	}
	try {
		const relayState = relay || { url: '', secret: '' };
		let raw = '';
		if (env && env.KV) {
			await 迁移地址列表(env, 'LINK.txt');
			raw = await env.KV.get('LINK.txt') || env.LINK || '';
		} else if (env) {
			raw = env.LINK || '';
		}
		let extraUrls = [];
		if (env && env.LINKSUB) extraUrls.push(...(await ADD(env.LINKSUB)));
		const lines = splitMixedLinkItems(await ADD(raw + '\n' + extraUrls.join('\n')));
		const own = [];
		const subs = [];
		for (const x of lines) {
			const item = x.trim();
			if (!item) continue;
			if (/^https?:\/\//i.test(item)) subs.push(item); else own.push(item);
		}
		if (env && env.WARP) {
			for (const w of await ADD(env.WARP)) {
				const item = w.trim();
				if (!item) continue;
				if (/^https?:\/\//i.test(item)) subs.push(item); else own.push(item);
			}
		}
		const uniqSubs = [...new Set(subs)];
		const ownUris = extractOwnNodeLines(own.join('\n'));
		const src = await getSUB(uniqSubs, { applyAlias: false, relay: relayState, env });
		const activeConfig = await resolveActiveSubConfig(env, subConfig);
		const subapi = await testSubApiAvailability(env, activeConfig);
		const pref = await readRegionPreference(env);
		const region = await buildRegionPayload(env, src, pref, ownUris);
		return new Response(JSON.stringify({
			ok: true,
			ownNodes: ownUris.length,
			sourceNodes: src.sourceNodes,
			totalNodes: ownUris.length + src.sourceNodes,
			relayConfigured: !!(relayState.url && relayState.secret),
			subapi,
			sources: src.diagnostics,
			region
		}), { headers });
	} catch (error) {
		return new Response(JSON.stringify({ ok: false, error: error && error.message ? error.message : String(error) }), { status: 500, headers });
	} finally {
		diagInFlight = false;
	}
}

// 用一个小型 SS 节点实际调用一次内部 SubAPI，确认 Service Binding、密钥与转换引擎都可用
async function testSubApiAvailability(env, configPath) {
	if (!getSubApiBinding(env)) return { ok: false, status: 0, error: '未绑定 SUBAPI_SERVICE' };
	const diagProxy = 'ss://YWVzLTEyOC1nY206ZGlhZ25vc3RpYw==@127.0.0.1:1#diag';
	try {
		const resp = await callSubApi(env, {
			target: 'clash',
			config: configPath || subConfig,
			emoji: false,
			list: false,
			tfo: false,
			scv: false,
			fdn: false,
			sort: false,
			new_name: true,
			data: [diagProxy],
		});
		const ok = resp.ok && /(^|\n)proxies\s*:/.test(resp.text || '');
		return {
			ok,
			status: resp.status,
			error: ok ? '' : 提取错误信息(resp.text || ''),
		};
	} catch (error) {
		return { ok: false, status: 0, error: error && error.message ? error.message : String(error) };
	}
}

async function 迁移地址列表(env, txt = 'ADD.txt') {
	const 旧数据 = await env.KV.get(`/${txt}`);
	const 新数据 = await env.KV.get(txt);

	if (旧数据 && !新数据) {
		// 写入新位置
		await env.KV.put(txt, 旧数据);
		// 删除旧数据
		await env.KV.delete(`/${txt}`);
		return true;
	}
	return false;
}

async function KV(request, env, txt = 'ADD.txt', guest) {
	const url = new URL(request.url);
	try {
		// POST请求处理
		if (request.method === "POST") {
			if (!env.KV) return new Response("未绑定KV空间", { status: 400 });
			try {
				const content = await request.text();
				await env.KV.put(txt, content);
				return new Response("保存成功");
			} catch (error) {
				console.error('保存KV时发生错误:', error);
				return new Response("保存失败: " + error.message, { status: 500 });
			}
		}

		// GET请求部分
		let content = '';
		let hasKV = !!env.KV;

		if (hasKV) {
			try {
				content = await env.KV.get(txt) || env.LINK || '';
			} catch (error) {
				console.error('读取KV时发生错误:', error);
				content = '读取数据时发生错误: ' + error.message;
			}
		}

		const activeSubConfig = await resolveActiveSubConfig(env, subConfig);
		const subUrlBase = 'https://' + url.hostname + '/' + mytoken;
		const guestUrlBase = 'https://' + url.hostname + '/sub?token=' + guest;
		const html = `
<!DOCTYPE html>
<html lang="zh-CN">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="referrer" content="no-referrer">
<title>${htmlEscape(FileName)} 订阅编辑</title>
<script src="/__assets/qrcode.min.js"></script>
<style>
  :root{
    --paper:#f6f5f0;
    --ink:#15191f;
    --muted:#6b7280;
    --soft:#8a8d85;
    --line:#d8d5cb;
    --line-strong:#b9b6aa;
    --teal:#0f766e;
    --teal-soft:#e7f3f1;
    --danger:#b42318;
  }
  *{box-sizing:border-box}
  html{scroll-behavior:smooth}
  body{
    margin:0;
    min-height:100dvh;
    color:var(--ink);
    background:
      radial-gradient(760px 460px at 92% 0%, rgba(15,118,110,.065), transparent 62%),
      radial-gradient(rgba(21,25,31,.04) 1px, transparent 1px),
      var(--paper);
    background-size:auto, 24px 24px, auto;
    font-family:-apple-system,BlinkMacSystemFont,"Segoe UI","PingFang SC","Hiragino Sans GB","Microsoft YaHei",sans-serif;
    -webkit-font-smoothing:antialiased;
  }
  a{color:inherit}
  button,input,textarea{font-family:inherit}
  .c-admin{min-height:100dvh}
  .c-wrap{max-width:1160px;margin:0 auto;padding-left:40px;padding-right:40px}
  .c-top{position:sticky;top:0;z-index:30;background:rgba(246,245,240,.9);backdrop-filter:blur(12px);border-bottom:1px solid var(--line)}
  .c-top-in{display:flex;align-items:center;gap:24px;min-height:64px}
  .wordmark{display:inline-flex;align-items:center;gap:10px;color:var(--ink);text-decoration:none;white-space:nowrap;flex:none}
  .wordmark .stamp{width:30px;height:30px;display:inline-flex;align-items:center;justify-content:center;border:1.5px solid var(--ink);border-radius:8px;color:var(--teal);flex:none}
  .wordmark-text{display:flex;flex-direction:column;gap:1px;line-height:1.15}
  .wordmark-text b{font-size:13px;font-weight:700;letter-spacing:.04em;color:var(--ink)}
  .wordmark-text small{font-size:9px;font-weight:600;letter-spacing:.035em;color:#7c837d}
  .c-nav{display:flex;align-items:center;gap:22px;margin-left:14px}
  .c-nav a{position:relative;padding:6px 0;color:#6b7280;font-size:12.5px;text-decoration:none;white-space:nowrap}
  .c-nav a:hover{color:var(--ink)}
  .c-nav a.active{color:var(--ink);font-weight:600}
  .c-nav a.active::after{content:"";position:absolute;left:0;right:0;bottom:-20px;height:1.5px;background:var(--teal)}
  .c-top-actions{margin-left:auto;display:flex;align-items:center;gap:8px}
  .c-pill{display:inline-flex;align-items:center;gap:6px;padding:5px 9px;border:1px solid var(--line);border-radius:999px;background:rgba(255,255,255,.5);color:#4b5563;font-size:11px;white-space:nowrap}
  .c-pill i{width:5px;height:5px;border-radius:50%;background:var(--teal)}
  .c-btn-ghost{height:34px;padding:0 12px;border:1px solid var(--line-strong);border-radius:8px;background:transparent;color:#3f464f;font-size:12px;font-weight:600;cursor:pointer;display:inline-flex;align-items:center;justify-content:center;text-decoration:none;white-space:nowrap;transition:all .16s ease}
  .c-btn-ghost:hover{border-color:var(--ink);background:var(--ink);color:var(--paper)}
  .c-primary{height:44px;padding:0 18px;border:0;border-radius:10px;background:var(--ink);color:#fbfbf8;display:inline-flex;align-items:center;justify-content:center;gap:9px;font-size:13px;font-weight:600;cursor:pointer;box-shadow:0 12px 24px -16px rgba(21,25,31,.65);transition:all .18s ease;white-space:nowrap}
  .c-primary:hover{background:var(--teal);transform:translateY(-1px)}
  .c-primary:active{transform:none}
  .c-primary:disabled{opacity:.65;cursor:wait;transform:none}
  .c-primary.small{height:40px;padding:0 15px}
  .c-btn-ghost:focus-visible,.c-primary:focus-visible,.c-link:focus-visible,.c-copy:focus-visible,.c-nav a:focus-visible,.save-btn:focus-visible,.back-btn:focus-visible{outline:2px solid var(--teal);outline-offset:3px}
  .c-main{padding-top:34px;padding-bottom:52px}
  .c-hero{display:flex;justify-content:space-between;align-items:flex-end;gap:24px;padding-bottom:26px;border-bottom:1.5px solid var(--ink)}
  .kicker{display:flex;align-items:center;gap:12px;margin:0 0 14px;color:var(--teal);font-size:11px;font-weight:700;letter-spacing:.16em;text-transform:uppercase}
  .kicker::before{content:"";width:30px;height:1.5px;background:var(--teal)}
  .c-hero h1{margin:0;font-size:clamp(38px,5vw,54px);line-height:1.08;letter-spacing:-.05em;font-weight:700}
  .c-hero h1 span{color:var(--teal)}
  .c-lead{margin:12px 0 0;color:#6b7280;font-size:14px;line-height:1.7}
  .c-hero-actions{display:flex;align-items:center;gap:10px;flex-wrap:wrap}
  .save-all-status{flex-basis:100%;min-height:16px;font-size:11.5px;line-height:1.45;color:#6b7280;text-align:right;overflow-wrap:anywhere}
  .c-metrics{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));border-bottom:1px solid var(--line);margin-bottom:30px}
  .c-metric{padding:19px 18px 19px 0;min-width:0}
  .c-metric + .c-metric{padding-left:22px;border-left:1px solid var(--line)}
  .c-metric .label{color:#93968f;font-size:10.5px;font-weight:600;letter-spacing:.12em;text-transform:uppercase}
  .c-metric .val{margin-top:8px;font-size:25px;font-weight:700;letter-spacing:-.04em;line-height:1.15;display:flex;align-items:baseline;gap:5px;overflow-wrap:anywhere}
  .c-metric .val small{color:#6b7280;font-size:11px;font-weight:500;letter-spacing:0}
  .c-metric .meta{margin-top:4px;color:#8a8d85;font-size:11.5px;line-height:1.5;overflow-wrap:anywhere}
  .c-metric .meta b{color:var(--teal);font-weight:600}
  .c-grid{display:grid;grid-template-columns:minmax(0,1.3fr) minmax(0,.85fr);gap:48px;align-items:start}
  .c-main-col{min-width:0;display:flex;flex-direction:column;gap:32px}
  .c-aside{min-width:0;display:flex;flex-direction:column;gap:30px}
  .c-section{min-width:0}
  .c-sec-head{display:flex;align-items:baseline;justify-content:space-between;gap:14px;margin-bottom:12px}
  .c-sec-head h2{margin:0;font-size:13px;font-weight:700;letter-spacing:.04em}
  .c-sec-head > span{color:#93968f;font-size:11px;letter-spacing:.03em;text-align:right;line-height:1.5}
  .editor-container{width:100%}
  .editor{display:block;width:100%;height:320px;margin:0;padding:14px 16px;border:1px solid var(--line);border-radius:8px;background:rgba(255,255,255,.55);color:#3f464f;font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,"Liberation Mono",monospace;font-size:12.5px;line-height:1.9;outline:0;resize:vertical;transition:border-color .16s ease,box-shadow .16s ease,background .16s ease}
  .editor::placeholder{color:#9a9d95}
  .editor:focus{border-color:var(--teal);background:#fff;box-shadow:0 0 0 3px rgba(15,118,110,.09)}
  .save-container{display:flex;flex-wrap:wrap;align-items:center;gap:10px;margin-top:12px}
  .save-status{color:#6b7280;font-size:12px;line-height:1.5}
  .save-hint{color:#8a8d85;font-size:11.5px;line-height:1.5}
  .save-btn,.back-btn{display:inline-flex;align-items:center;justify-content:center;height:36px;padding:0 14px;border-radius:8px;font-size:12.5px;font-weight:600;cursor:pointer;transition:all .16s ease;white-space:nowrap}
  .save-btn{border:0;background:var(--ink);color:#fbfbf8}
  .save-btn:hover{background:var(--teal)}
  .save-btn:disabled{opacity:.65;cursor:wait}
  .back-btn{border:1px solid var(--line-strong);background:transparent;color:#3f464f}
  .back-btn:hover{border-color:var(--ink);background:var(--ink);color:var(--paper)}
  .diag-row{display:flex;align-items:center;flex-wrap:wrap;gap:10px;margin-top:16px}
  .source-diag{margin-top:10px;font-size:12px;line-height:1.85;color:#4b5563}
  .source-diag:empty{display:none}
  .c-subpanel{padding:16px 0 17px;border-top:1px solid var(--line)}
  .c-subpanel:last-child{border-bottom:1px solid var(--line)}
  .c-subhead{display:flex;align-items:baseline;justify-content:space-between;gap:12px;margin-bottom:10px}
  .c-subhead h3{margin:0;font-size:12.5px;font-weight:700;letter-spacing:.02em}
  .c-status{color:#8a8d85;font-size:11.5px;font-weight:400;line-height:1.5;text-align:right}
  .region-list{display:flex;flex-wrap:wrap;gap:8px 16px;margin-bottom:12px;font-size:12.5px;color:#3f464f}
  .region-list label,.source-region-list label,.source-region-checkbox + span{display:inline-flex;align-items:center;gap:5px;cursor:pointer}
  .region-checkbox,.source-region-checkbox{width:14px;height:14px;margin:0;accent-color:var(--teal);cursor:pointer}
  .region-actions{display:flex;flex-wrap:wrap;align-items:center;gap:8px}
  .c-help{margin:10px 0 0;color:#8a8d85;font-size:11.5px;line-height:1.65}
  .source-region-list{display:flex;flex-direction:column;gap:10px;font-size:12.5px;color:#3f464f}
  [data-source-card]{border-color:var(--line)!important;border-radius:10px!important;padding:12px 14px!important;background:rgba(255,255,255,.58)!important;gap:8px!important}
  .source-alias-input{width:150px;padding:4px 8px!important;border:1px solid var(--line-strong)!important;border-radius:6px!important;background:#fff!important;color:var(--ink)!important;font-size:12.5px!important;outline:0}
  .source-alias-input:focus{border-color:var(--teal)!important;box-shadow:0 0 0 3px rgba(15,118,110,.09)}
  [data-source-card] .save-btn,[data-source-card] .back-btn{height:30px;padding:0 10px!important;font-size:11.5px!important;border-radius:7px}
  .source-meta{color:#8a8d85!important;line-height:1.5}
  .source-save-status{color:#6b7280!important;line-height:1.5}
  .c-addr{border-top:1px solid var(--line)}
  .c-addr-item{border-bottom:1px solid var(--line);padding:10px 0}
  .c-addr-row{display:flex;align-items:center;gap:8px}
  .c-addr-type{flex:none;width:58px;color:#3f464f;font-size:11px;font-weight:700}
  .c-addr-url{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;color:#4b5563;font-size:11px;font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;text-decoration:none}
  .c-addr-url:hover{color:var(--teal);text-decoration:underline}
  .c-copy{flex:none;width:28px;height:28px;border:1px solid transparent;border-radius:7px;background:transparent;color:#6b7280;display:flex;align-items:center;justify-content:center;cursor:pointer;transition:all .15s ease}
  .c-copy:hover{border-color:var(--line);background:#fff;color:var(--teal)}
  .qr-box{margin:8px 0 2px 66px}
  .qr-box:empty{display:none}
  .qr-box img,.qr-box canvas{display:block;width:148px!important;height:148px!important;padding:6px;border:1px solid var(--line);border-radius:8px;background:#fff;box-sizing:content-box}
  .guest-toggle-row{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:12px 0;border-bottom:1px solid var(--line);color:#8a8d85;font-size:11.5px}
  .c-link{padding:0;border:0;background:none;color:var(--teal);font-size:12px;font-weight:600;cursor:pointer}
  .sub-name-panel{padding:14px 0 15px;border-bottom:1px solid var(--line)}
  .sub-name-row{display:flex;align-items:center;flex-wrap:wrap;gap:8px}
  .sub-name-input{flex:1;min-width:130px;height:36px;padding:0 10px;border:1px solid var(--line-strong);border-radius:8px;background:#fff;color:var(--ink);font-size:12.5px;outline:0;transition:border-color .16s ease,box-shadow .16s ease}
  .sub-name-input::placeholder{color:#a2a59d}
  .sub-name-input:focus{border-color:var(--teal);box-shadow:0 0 0 3px rgba(15,118,110,.09)}
  .sub-name-btn{height:36px;padding:0 12px}
  #subNameStatus{overflow-wrap:anywhere}
  .notice-content{border-bottom:1px solid var(--line);padding-bottom:8px}
  .guest-note{padding:10px 0 6px;color:#6b7280;font-size:11.5px;line-height:1.65;overflow-wrap:anywhere}
  .guest-note strong{color:var(--ink);font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;font-size:11px;font-weight:600}
  .notice-content .c-addr-item:last-child{border-bottom:0;padding-bottom:4px}
  .c-kv{display:flex;justify-content:space-between;gap:14px;padding:10px 0;border-bottom:1px solid var(--line);font-size:12.5px}
  .c-kv:first-child{border-top:1px solid var(--line)}
  .c-kv span{color:#8a8d85;flex:none}
  .c-kv b{color:#2c3238;font-weight:600;text-align:right;overflow-wrap:anywhere;line-height:1.55}
  .c-kv-col{flex-direction:column;gap:4px}
  .c-kv-col small{color:#6b7280;font-size:11px;line-height:1.6;overflow-wrap:anywhere;font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace}
  .c-banner{margin-top:12px;padding:10px 12px;border-left:3px solid var(--teal);border-radius:4px 8px 8px 4px;background:var(--teal-soft);color:#155e59;font-size:12px;line-height:1.65}
  .c-empty{padding:14px 0;color:var(--muted);font-size:13px;line-height:1.7}
  .c-admin-foot{border-top:1px solid var(--line);padding:16px 0 28px;color:#9a9d95;font-size:11px}
  .c-admin-foot .c-wrap{display:flex;justify-content:space-between;gap:14px}
  #passwordPanel{position:fixed;inset:0;z-index:80;padding:20px;background:rgba(21,25,31,.45);backdrop-filter:blur(4px);overflow:auto}
  .c-modal{width:100%;max-width:432px;margin:9vh auto 0;padding:24px;border:1px solid var(--line-strong);border-radius:12px;background:#fbfaf6;box-shadow:0 30px 70px -22px rgba(21,25,31,.45)}
  .c-modal-head{display:flex;align-items:flex-start;justify-content:space-between;gap:12px}
  .c-modal-head .kicker{margin-bottom:14px}
  .c-modal-close{flex:none;width:30px;height:30px;margin:-4px -6px 0 0;border:0;border-radius:7px;background:transparent;color:#8a8d85;font-size:22px;line-height:1;cursor:pointer}
  .c-modal-close:hover{background:rgba(21,25,31,.06);color:var(--ink)}
  .c-modal h3{margin:0 0 6px;font-size:19px;letter-spacing:-.02em}
  .c-modal-sub{margin:0 0 16px;color:#6b7280;font-size:12.5px;line-height:1.65}
  .c-field{margin-bottom:11px}
  .c-field label{display:block;margin-bottom:5px;color:#4b5563;font-size:11px;font-weight:600;letter-spacing:.04em}
  .c-field input{width:100%;height:42px;padding:0 2px;border:0;border-bottom:1.5px solid var(--line-strong);border-radius:0;background:transparent;color:var(--ink);font-size:14px;outline:0}
  .c-field input:focus{border-color:var(--teal);box-shadow:0 1.5px 0 var(--teal)}
  .c-modal-foot{display:flex;align-items:center;justify-content:space-between;gap:12px;margin-top:16px}
  .c-modal-foot .c-status{flex:1;min-width:0;text-align:left;overflow-wrap:anywhere}
  .c-modal-actions{display:flex;justify-content:flex-end;gap:8px;flex:none}
  .c-toast{position:fixed;left:50%;bottom:24px;z-index:90;padding:9px 14px;border-radius:8px;background:var(--ink);color:#fbfbf8;font-size:12.5px;box-shadow:0 12px 30px -10px rgba(0,0,0,.4);opacity:0;pointer-events:none;transform:translate(-50%,10px);transition:all .2s ease}
  .c-toast.show{opacity:1;transform:translate(-50%,0)}
  .cf-section{margin-top:36px;padding-top:28px;border-top:1.5px solid var(--ink)}
  .cf-status-strip{display:flex;align-items:center;justify-content:space-between;gap:14px;padding:12px 14px;border:1px solid var(--line);border-radius:9px;background:rgba(255,255,255,.55)}
  .cf-status-main{display:flex;align-items:center;gap:10px;min-width:0}
  .cf-status-dot{width:8px;height:8px;border-radius:50%;background:var(--teal);flex:none;box-shadow:0 0 0 3px rgba(15,118,110,.1)}
  .cf-status-dot.off{background:#9ca3af;box-shadow:0 0 0 3px rgba(156,163,175,.15)}
  .cf-status-text{font-size:12.5px;line-height:1.5;overflow-wrap:anywhere}
  .cf-status-text b{font-weight:600}
  .cf-status-text small{display:block;margin-top:2px;color:var(--muted);font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;font-size:11px}
  .cf-status-pill{flex:none;padding:4px 9px;border-radius:999px;background:var(--teal-soft);color:#155e59;font-size:11px;font-weight:600}
  .cf-status-pill.disabled{background:#eceae3;color:#73776f}
  .cf-layout{display:grid;grid-template-columns:minmax(0,1fr) 318px;gap:28px;margin-top:18px;align-items:start}
  .cf-main{min-width:0}
  .cf-toolbar{display:flex;flex-wrap:wrap;align-items:center;gap:8px}
  .cf-toolbar .cf-flex{flex:1}
  .cf-small{height:30px!important;padding:0 10px!important;font-size:11.5px!important}
  .cf-count{color:#7b8078;font-size:11.5px;line-height:1.5}
  .cf-count b{color:var(--teal);font-weight:700}
  .cf-hint{display:flex;flex-wrap:wrap;align-items:center;gap:7px;margin:10px 0 12px;color:#8a8d85;font-size:11px;line-height:1.6}
  .cf-hint i{width:5px;height:5px;border-radius:50%;background:var(--line-strong);flex:none}
  .cf-hint .cf-count{margin-left:auto;white-space:nowrap}
  .cf-group-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:11px;align-items:start}
  .cf-card{border:1px solid var(--line);border-radius:10px;background:rgba(255,255,255,.56);overflow:hidden;transition:border-color .16s ease,background .16s ease}
  .cf-card:hover{border-color:var(--line-strong)}
  .cf-card.off{background:rgba(246,245,240,.5);border-color:#e2dfd6}
  .cf-card.off .cf-card-head{background:rgba(246,245,240,.78)}
  .cf-card-head{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:10px 12px;border-bottom:1px solid var(--line);background:rgba(246,245,240,.55)}
  .cf-card-title{display:flex;align-items:center;min-width:0;gap:7px;font-size:12.5px;font-weight:600}
  .cf-card-title .cf-gname{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
  .cf-card-right{display:flex;align-items:center;gap:8px;flex:none}
  .cf-card-count{color:#8a8d85;font-size:10.5px;font-variant-numeric:tabular-nums;white-space:nowrap}
  .cf-card.off .cf-card-count{color:#a5a69e}
  .cf-switch{position:relative;display:inline-flex;align-items:center;width:30px;height:18px;flex:none;cursor:pointer}
  .cf-switch input{position:absolute;opacity:0;width:0;height:0}
  .cf-switch .cf-track{position:absolute;inset:0;border-radius:999px;background:#c9c7bd;transition:background .16s ease}
  .cf-switch .cf-track::after{content:"";position:absolute;top:2px;left:2px;width:14px;height:14px;border-radius:50%;background:#fff;box-shadow:0 1px 3px rgba(21,25,31,.25);transition:transform .16s ease}
  .cf-switch input:checked + .cf-track{background:var(--teal)}
  .cf-switch input:checked + .cf-track::after{transform:translateX(12px)}
  .cf-switch input:focus-visible + .cf-track{outline:2px solid var(--teal);outline-offset:2px}
  .cf-switch input:disabled + .cf-track{opacity:.65;cursor:not-allowed}
  .cf-list{padding:4px 0;transition:opacity .16s ease}
  .cf-card.off .cf-list{opacity:.42}
  .cf-item{display:flex;align-items:flex-start;gap:9px;padding:7px 12px;cursor:pointer;transition:background .12s ease}
  .cf-item:hover{background:rgba(15,118,110,.045)}
  .cf-card.off .cf-item:hover{background:transparent}
  .cf-item input[type="checkbox"]{width:15px;height:15px;margin:1px 0 0;accent-color:var(--teal);flex:none;cursor:pointer}
  .cf-card.off .cf-item input[type="checkbox"]{accent-color:#aeb0a8}
  .cf-item-text{min-width:0;flex:1}
  .cf-rule-name{display:block;color:#2c3238;font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;font-size:11.5px;line-height:1.45;overflow-wrap:anywhere}
  .cf-rule-sub{display:block;margin-top:2px;color:#92968d;font-size:10.5px;line-height:1.35;overflow-wrap:anywhere}
  .cf-item.locked{background:rgba(246,245,240,.7);cursor:default}
  .cf-item.locked input{accent-color:#9ca3af;cursor:not-allowed}
  .cf-tag{display:inline-flex;align-items:center;height:17px;padding:0 5px;border-radius:4px;font-size:9.5px;font-weight:600;letter-spacing:.02em;vertical-align:1px;margin-left:4px}
  .cf-tag.lock{background:#e9e7df;color:#6b7280}
  .cf-tag.keep{background:var(--teal-soft);color:#155e59}
  .cf-card.off .cf-tag.keep{background:#e9e7df;color:#8c8f86}
  .cf-card.off .cf-rule-name{color:#787c74}
  .cf-list-block{margin-top:13px}
  .cf-list-head{display:flex;align-items:baseline;justify-content:space-between;gap:10px;padding:0 2px 7px;color:#5f655f;font-size:11px;font-weight:600}
  .cf-list-head small{color:#9a9e96;font-size:10.5px;font-weight:400}
  .cf-group-list{border:1px solid var(--line);border-radius:11px;background:rgba(255,255,255,.55);overflow:hidden}
  .cf-row{background:rgba(255,255,255,.46);transition:background .15s ease,opacity .15s ease;-webkit-touch-callout:none}
  .cf-row + .cf-row{border-top:1px solid var(--line)}
  .cf-row-head{display:flex;align-items:center;gap:8px;min-height:46px;padding:9px 12px;cursor:pointer;-webkit-user-select:none;user-select:none;-webkit-touch-callout:none}
  .cf-row-head:hover{background:rgba(15,118,110,.04)}
  .cf-drag{width:24px;height:38px;margin:-6px -4px;flex:none;display:inline-flex;align-items:center;justify-content:center;text-align:center;color:#b1b4ab;font-size:15px;line-height:1;letter-spacing:-2px;cursor:grab;touch-action:none;-webkit-user-select:none;user-select:none;-webkit-touch-callout:none}
  .cf-drag:active{cursor:grabbing}
  .cf-row.locked .cf-drag{visibility:hidden}
  .cf-expand{width:20px;height:20px;flex:none;border:0;border-radius:5px;background:transparent;color:#8d928a;font-size:11px;line-height:1;cursor:pointer;display:inline-flex;align-items:center;justify-content:center;transition:transform .15s ease,background .15s ease}
  .cf-expand:hover{background:rgba(15,118,110,.08)}
  .cf-row.expanded .cf-expand{transform:rotate(90deg)}
  .cf-row-name{min-width:0;font-size:12.5px;font-weight:600;color:#22272b;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
  .cf-row-meta{flex:none;color:#92968d;font-size:10.5px;white-space:nowrap;font-variant-numeric:tabular-nums}
  .cf-row-spacer{flex:1}
  .cf-badge{display:inline-flex;align-items:center;height:17px;padding:0 5px;border-radius:4px;background:#e9e7df;color:#6b7280;font-size:9.5px;font-weight:600;white-space:nowrap;flex:none}
  .cf-badge.lock{background:var(--teal-soft);color:#155e59}
  .cf-row-detail{display:none;padding:3px 0 5px 36px;border-top:1px solid rgba(225,225,216,.75);background:rgba(250,249,246,.78)}
  .cf-row.expanded .cf-row-detail{display:block}
  .cf-row.disabled{opacity:.56;background:rgba(246,245,240,.65)}
  .cf-row.disabled .cf-row-name{color:#898d85}
  .cf-row.disabled .cf-row-meta{color:#a5a79f}
  .cf-row.dragging{opacity:.58;background:#eaf5f2;box-shadow:0 10px 24px -16px rgba(15,118,110,.5);position:relative;z-index:2}
  body.cf-touch-dragging{-webkit-user-select:none;user-select:none}
  .cf-row.drag-before{box-shadow:inset 0 2px 0 var(--teal)}
  .cf-row.drag-after{box-shadow:inset 0 -2px 0 var(--teal)}
  .cf-disabled-list{background:rgba(246,245,240,.5);border-color:#e1dfd6}
  .cf-empty-disabled{padding:12px;text-align:center;color:#a0a39b;font-size:11.5px;background:rgba(246,245,240,.35)}
  .cf-code-wrap{display:none;margin-top:14px}
  .cf-code-wrap.open{display:block}
  .cf-code-head{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:9px 12px;border:1px solid var(--line);border-bottom:0;border-radius:9px 9px 0 0;background:rgba(255,255,255,.6);color:#6b7280;font-size:11.5px}
  .cf-code-head b{color:#2c3238;font-weight:600}
  .cf-code{margin:0;padding:14px 15px;max-height:280px;overflow:auto;border:1px solid var(--line);border-radius:0 0 9px 9px;background:#fbfaf6;color:#3f464f;font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;font-size:11.5px;line-height:1.65;white-space:pre-wrap;word-break:break-all}
  .cf-banner{margin-top:14px;padding:10px 12px;border-left:3px solid var(--teal);border-radius:4px 8px 8px 4px;background:var(--teal-soft);color:#155e59;font-size:12px;line-height:1.65}
  .cf-aside{position:sticky;top:84px;min-width:0}
  .cf-stage{padding:12px;border-radius:22px;background:linear-gradient(145deg,#e6e9f7 0%,#eef0f8 56%,#e5f0ef 100%);border:1px solid #d5d8e7;box-shadow:0 22px 42px -32px rgba(48,55,102,.38)}
  .cf-stage-head{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:2px 5px 10px;color:#4b5275;font-size:11px;font-weight:600}
  .cf-stage-head span:last-child{color:#7f86a5;font-size:10px;font-weight:400}
  .cf-phone{position:relative;width:100%;border-radius:30px;padding:7px;background:#1b2030;box-shadow:0 12px 24px -16px rgba(26,32,55,.5)}
  .cf-screen{position:relative;border-radius:24px;background:#f3f5fb;overflow:hidden}
  .cf-top{padding:13px 14px 12px;color:#fff;background:linear-gradient(135deg,#5662ee 0%,#6f5ce8 55%,#4b96ea 100%)}
  .cf-top-row{display:flex;align-items:center;justify-content:space-between;gap:10px}
  .cf-brand{display:flex;align-items:center;gap:8px;min-width:0}
  .cf-logo{width:23px;height:23px;border-radius:8px;background:rgba(255,255,255,.22);display:inline-flex;align-items:center;justify-content:center;font-size:12px;font-weight:700;letter-spacing:-.04em;flex:none}
  .cf-brand b{display:block;font-size:12.5px;line-height:1.25;letter-spacing:.01em;font-weight:700}
  .cf-brand small{display:block;margin-top:1px;color:rgba(255,255,255,.72);font-size:9.5px}
  .cf-live{display:inline-flex;align-items:center;gap:4px;padding:3px 6px;border:1px solid rgba(255,255,255,.25);border-radius:999px;background:rgba(255,255,255,.12);font-size:9px;font-weight:600;letter-spacing:.04em;white-space:nowrap}
  .cf-live::before{content:"";width:4px;height:4px;border-radius:50%;background:#86f7d9}
  .cf-sub{margin-top:9px;color:rgba(255,255,255,.72);font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;font-size:9.5px;line-height:1.4;overflow-wrap:anywhere}
  .cf-stats{display:grid;grid-template-columns:repeat(3,1fr);gap:6px;margin-top:11px}
  .cf-stat{padding:7px 8px;border:1px solid rgba(255,255,255,.16);border-radius:11px;background:rgba(255,255,255,.12)}
  .cf-stat b{display:block;font-size:16px;line-height:1.1;letter-spacing:-.02em}
  .cf-stat span{display:block;margin-top:3px;color:rgba(255,255,255,.68);font-size:9px;white-space:nowrap}
  .cf-fc-tabs{display:flex;gap:4px;padding:9px 12px 0;background:#f3f5fb}
  .cf-fc-tabs button{flex:1;height:30px;border:0;border-radius:9px 9px 0 0;background:transparent;color:#858aa3;font-size:11px;font-weight:600;cursor:pointer;transition:all .15s ease}
  .cf-fc-tabs button.active{background:#fff;color:#4853d8;box-shadow:0 -3px 10px -8px rgba(65,73,128,.35)}
  .cf-fc-body{height:404px;overflow-y:auto;padding:9px 10px 12px;background:#fff;scrollbar-width:thin;scrollbar-color:#d5d7e5 transparent}
  .cf-fc-body::-webkit-scrollbar{width:5px}
  .cf-fc-body::-webkit-scrollbar-thumb{background:#d5d7e5;border-radius:99px}
  .cf-fc-section{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:2px 3px 8px;color:#959ab0;font-size:9.5px;letter-spacing:.07em;text-transform:uppercase}
  .cf-fc-section b{color:#666d88;font-weight:600}
  .cf-fc-rule{display:flex;align-items:center;gap:9px;margin-bottom:6px;padding:8px 9px;border:1px solid #e8eaf3;border-radius:12px;background:#fbfcff}
  .cf-fc-icon{width:25px;height:25px;border-radius:8px;display:inline-flex;align-items:center;justify-content:center;flex:none;font-size:11px;font-weight:700}
  .cf-fc-icon.direct{background:#e6f5ef;color:#17856d}
  .cf-fc-icon.reject{background:#fdebe7;color:#c9583d}
  .cf-fc-icon.proxy{background:#eaeaff;color:#5361d8}
  .cf-fc-icon.match{background:#f1e9ff;color:#7a4bcc}
  .cf-fc-main{min-width:0;flex:1}
  .cf-fc-name{display:block;color:#282f45;font-size:10.5px;font-weight:600;line-height:1.35;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
  .cf-fc-path{display:block;margin-top:2px;color:#9aa0b4;font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;font-size:8.5px;line-height:1.3;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
  .cf-fc-target{flex:none;padding:3px 6px;border-radius:6px;background:#eef0fb;color:#545fba;font-size:9px;font-weight:600;white-space:nowrap}
  .cf-fc-empty{padding:44px 18px;text-align:center;color:#989db2;font-size:11px;line-height:1.7}
  .cf-fc-empty b{display:block;margin-bottom:4px;color:#69708b;font-size:12px}
  .cf-fc-group-card{margin-bottom:8px;padding:10px 10px 9px;border:1px solid #e5e8f5;border-radius:14px;background:#fbfcff}
  .cf-fc-group-head{display:flex;align-items:center;justify-content:space-between;gap:8px}
  .cf-fc-group-name{display:flex;align-items:center;gap:6px;min-width:0;color:#293048;font-size:11.5px;font-weight:700}
  .cf-fc-group-name span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
  .cf-fc-group-count{padding:3px 6px;border-radius:6px;background:#eef1ff;color:#5662dc;font-size:9px;font-weight:600;white-space:nowrap}
  .cf-fc-group-pills{display:flex;flex-wrap:wrap;gap:5px;margin-top:8px}
  .cf-fc-pill{padding:4px 7px;border:1px solid #e0e4f3;border-radius:7px;background:#fff;color:#6d738d;font-size:9px;line-height:1.2}
  .cf-fc-pill.selected{border-color:#c7cdfa;background:#eff1ff;color:#4c58cc;font-weight:600}
  .cf-fc-excluded{margin:10px 2px 0;padding-top:9px;border-top:1px dashed #e1e4f0;color:#9ba0b4;font-size:9px;line-height:1.5}
  .cf-fc-bottom{display:flex;justify-content:space-around;align-items:center;height:36px;border-top:1px solid #e8eaf4;background:#fff;color:#9da2b7;font-size:9px}
  .cf-fc-bottom span{display:inline-flex;align-items:center;gap:4px}
  .cf-fc-bottom span.active{color:#4853d8;font-weight:600}
  .cf-side-note{margin:10px 6px 0;color:#737a95;font-size:10.5px;line-height:1.65}
  .cf-side-note code{font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;font-size:10px}
  .cf-badge.custom{background:#eef0ff;color:#4c58cc}
  .cf-row-action{flex:none;height:24px;padding:0 7px;border:1px solid var(--line);border-radius:6px;background:rgba(255,255,255,.65);color:#5f655f;font-size:10.5px;line-height:1;cursor:pointer;transition:all .14s ease}
  .cf-row-action:hover{border-color:var(--teal);color:var(--teal);background:#fff}
  .cf-row-action.danger:hover{border-color:#c9583d;color:#c9583d}
  .cf-custom-detail{padding:8px 12px 10px 36px}
  .cf-custom-rule{display:flex;align-items:flex-start;gap:8px;padding:5px 0;color:#2c3238;font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;font-size:11px;line-height:1.55;overflow-wrap:anywhere}
  .cf-custom-rule + .cf-custom-rule{border-top:1px dashed rgba(215,216,206,.75)}
  .cf-custom-rule-index{flex:none;width:18px;color:#9a9e96;text-align:right;font-size:10px}
  .cf-custom-empty{padding:6px 0 2px;color:#92968d;font-size:11px}
  #cfCustomPanel{position:fixed;inset:0;z-index:85;padding:20px;background:rgba(21,25,31,.45);backdrop-filter:blur(4px);overflow:auto}
  .cf-custom-modal{max-width:560px}
  .cf-custom-form-row{display:grid;grid-template-columns:110px minmax(0,1fr);gap:12px}
  .cf-custom-modal .c-field textarea{width:100%;min-height:158px;padding:10px 12px;border:1px solid var(--line-strong);border-radius:9px;background:rgba(255,255,255,.72);color:var(--ink);font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;font-size:12.5px;line-height:1.65;resize:vertical;outline:0;box-sizing:border-box}
  .cf-custom-modal .c-field textarea:focus{border-color:var(--teal);box-shadow:0 0 0 3px rgba(15,118,110,.12)}
  .cf-custom-tip{margin:-2px 0 12px;color:#6b7280;font-size:11.5px;line-height:1.7}
  .cf-custom-tip code{padding:1px 5px;border-radius:4px;background:#efeee7;color:#3f464f;font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;font-size:10.5px}
  .cf-custom-error{display:none;margin:0 0 10px;padding:8px 10px;border-left:3px solid #c9583d;border-radius:4px 7px 7px 4px;background:#fef1ed;color:#9b3d29;font-size:11.5px;line-height:1.6}
  .cf-custom-error.show{display:block}
  .cf-icon-field{position:relative}
  .cf-icon-row{display:flex;align-items:center;gap:8px}
  .cf-icon-row input{flex:1;min-width:0}
  .cf-icon-pick-btn{flex:none;display:inline-flex;align-items:center;gap:4px;height:34px;padding:0 10px;border:1px solid var(--line-strong);border-radius:8px;background:#fff;color:#4b5563;font-size:12px;font-weight:600;line-height:1;white-space:nowrap;cursor:pointer;transition:all .14s ease}
  .cf-icon-pick-btn:hover,.cf-icon-pick-btn[aria-expanded="true"]{border-color:var(--teal);color:var(--teal);background:#f4fbf9}
  .cf-icon-picker{display:none;position:absolute;left:0;top:calc(100% + 6px);z-index:8;width:min(336px,calc(100vw - 96px));padding:8px;border:1px solid var(--line);border-radius:12px;background:#fff;box-shadow:0 12px 30px rgba(21,25,31,.16)}
  .cf-icon-picker.open{display:block}
  .cf-icon-grid{display:grid;grid-template-columns:repeat(8,minmax(0,1fr));gap:3px;max-height:214px;overflow-y:auto}
  .cf-icon-choice{display:flex;align-items:center;justify-content:center;height:34px;border:0;border-radius:8px;background:transparent;font-size:18px;line-height:1;cursor:pointer;transition:background .12s ease}
  .cf-icon-choice:hover{background:#eef0ff}
  .cf-icon-choice.active{background:#fff3c4;box-shadow:inset 0 0 0 1px #f0c64a}
  .cf-icon-clear{width:100%;height:30px;margin-top:6px;border:1px solid var(--line);border-radius:7px;background:#fbfcff;color:#6b7280;font-size:11.5px;cursor:pointer}
  .cf-icon-clear:hover{border-color:var(--teal);color:var(--teal)}
  @media (max-width:1020px){
    .cf-layout{grid-template-columns:1fr}
    .cf-aside{position:static;max-width:360px;margin:0 auto;width:100%}
  }
  @media (max-width:680px){
    .cf-group-grid{grid-template-columns:1fr}
    .cf-toolbar .cf-flex{display:none}
    .cf-fc-body{height:380px}
    .cf-drag{width:28px;height:42px;margin:-8px -5px}
    .cf-custom-form-row{grid-template-columns:1fr}
    .cf-row-action{padding:0 6px}
  }
  @media (max-width:980px){
    .c-nav{display:none}
    .c-grid{grid-template-columns:1fr;gap:34px}
    .c-metrics{grid-template-columns:repeat(2,minmax(0,1fr))}
    .c-metric:nth-child(3){padding-left:0;border-left:0;border-top:1px solid var(--line)}
    .c-metric:nth-child(4){border-top:1px solid var(--line)}
  }
  @media (max-width:640px){
    .c-wrap{padding-left:22px;padding-right:22px}
    .c-top-in{min-height:58px;gap:10px}
    .c-pill{display:none}
    .c-top-actions{gap:6px}
    .c-btn-ghost{height:32px;padding:0 10px;font-size:11.5px}
    .c-main{padding-top:26px;padding-bottom:36px}
    .c-hero{align-items:flex-start;flex-direction:column;gap:16px;padding-bottom:22px}
    .c-hero h1{font-size:36px}
    .save-all-status{text-align:left}
    .editor{height:280px}
    .c-sec-head{align-items:flex-start;flex-direction:column;gap:4px}
    .c-sec-head > span{text-align:left}
    .c-modal-foot{align-items:stretch;flex-direction:column}
    .c-modal-actions{justify-content:flex-end}
    .c-admin-foot .c-wrap{padding-bottom:18px}
  }
</style>
</head>
<body>
<div class="c-admin">
  <header class="c-top">
    <div class="c-wrap c-top-in">
      <a class="wordmark" href="#c-overview">
        <span class="stamp" aria-hidden="true">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3 5 6v5.5c0 4.4 2.9 7.6 7 9.5 4.1-1.9 7-5.1 7-9.5V6l-7-3Z"/><path d="m9.2 12.1 2 2 3.7-4"/></svg>
        </span>
        <span class="wordmark-text"><b>订阅管理器</b><small>by Woo Sphinx</small></span>
      </a>
      <nav class="c-nav" aria-label="控制台导航">
        <a class="active" href="#c-overview">概览</a>
        <a href="#source-editor">订阅源</a>
        <a href="#addresses">订阅地址</a>
        <a href="#regions">节点筛选</a>
        <a href="#custom-config">自定义配置</a>
      </nav>
      <div class="c-top-actions">
        <span class="c-pill"><i></i><span>已登录</span></span>
        <button class="c-btn-ghost" type="button" id="togglePasswordPanelBtn" onclick="togglePasswordPanel()">修改密码</button>
        <a class="c-btn-ghost" href="/__auth/logout">退出登录</a>
      </div>
    </div>
  </header>

  <main class="c-wrap c-main" id="c-overview">
    <div class="c-hero">
      <div>
        <p class="kicker">控制台 · 01</p>
        <h1>订阅管理<span>。</span></h1>
        <p class="c-lead">管理汇聚订阅源、订阅地址与节点地区筛选规则。</p>
      </div>
      <div class="c-hero-actions">
        <button class="c-primary" type="button" id="saveAllBtn" onclick="saveAllSettings(this)">
          <span>保存并同步</span>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h13"/><path d="m13 6 6 6-6 6"/></svg>
        </button>
        <span class="save-all-status" id="saveAllStatus" role="status" aria-live="polite"></span>
      </div>
    </div>

    <div class="c-metrics">
      <div class="c-metric">
        <div class="label">订阅地址 / Endpoints</div>
        <div class="val">6 <small>种</small></div>
        <div class="meta">含自适应 / Clash / Sing-box</div>
      </div>
      <div class="c-metric">
        <div class="label">节点总数 / Nodes</div>
        <div class="val"><span id="metricNodes">--</span> <small>个</small></div>
        <div class="meta" id="metricNodesMeta">正在读取节点地区…</div>
      </div>
      <div class="c-metric">
        <div class="label">地区数量 / Regions</div>
        <div class="val"><span id="metricRegions">--</span> <small>个</small></div>
        <div class="meta">用于默认节点过滤</div>
      </div>
      <div class="c-metric">
        <div class="label">订阅源 / Sources</div>
        <div class="val"><span id="metricSources">--</span> <small>个</small></div>
        <div class="meta" id="metricSourcesMeta">正在读取订阅源…</div>
      </div>
    </div>

    <div class="c-grid">
      <div class="c-main-col">
        <section class="c-section" id="source-editor">
          <div class="c-sec-head"><h2>订阅源配置</h2><span>${htmlEscape(FileName)} 汇聚订阅编辑</span></div>
          <div class="editor-container">
            ${hasKV ? `
            <textarea class="editor" placeholder="每行一个订阅源或节点链接，支持「备注 | 地址」格式" id="content">${htmlEscape(content)}</textarea>
            <div class="save-container">
              <button class="save-btn c-primary small" id="editorSaveBtn" type="button" onclick="saveContent(this)">保存配置</button>
              <span class="save-status" id="saveStatus"></span>
              <span class="save-hint">修改后失焦或 5 秒后会自动保存</span>
            </div>
            ` : '<p class="c-empty">请绑定 <strong>变量名称</strong> 为 <strong>KV</strong> 的 KV 命名空间，才能在线编辑订阅源。</p>'}
          </div>
          <div class="diag-row">
            <button type="button" class="back-btn" id="diagBtn" onclick="checkSources(this)">检测订阅源</button>
            <span class="save-hint">检测各订阅源当前是否可抓取及节点数量（操作间隔 30 秒）</span>
          </div>
          <div id="sourceDiag" class="source-diag"></div>
        </section>

        <section class="c-section" id="regions">
          <div class="c-sec-head"><h2>节点地区筛选</h2><span>默认规则与各订阅源独立规则</span></div>
          <div id="regionPanel" class="c-subpanel">
            <div class="c-subhead"><h3>默认节点地区选择</h3><span id="regionStatus" class="c-status">加载中...</span></div>
            <div id="regionList" class="region-list"></div>
            <div class="region-actions">
              <button type="button" class="back-btn" onclick="toggleAllRegions(true)">全选</button>
              <button type="button" class="save-btn" id="regionSaveBtn" onclick="saveRegions(this)">保存默认地区</button>
              <button type="button" class="back-btn" onclick="loadRegions()">刷新地区</button>
              <span id="regionSaveStatus" class="c-status"></span>
            </div>
            <p class="c-help">这里的设置作为所有订阅源的默认过滤；下方订阅源单独保存后会优先使用自己的地区和别名。默认全选。</p>
          </div>
          <div id="sourceRegionPanel" class="c-subpanel">
            <div class="c-subhead"><h3>各订阅源独立地区选择</h3><span id="sourceRegionStatus" class="c-status">加载中...</span></div>
            <div id="sourceRegionList" class="source-region-list"></div>
            <p class="c-help">自动通过订阅域名中间段识别；可修改别名，和勾选要保留的国家/地区一起点击“确定保存”。未单独保存的订阅源跟随默认地区选择。</p>
          </div>
        </section>
      </div>

      <aside class="c-aside">
        <section id="addresses">
          <div class="c-sec-head"><h2>订阅地址</h2><span>点击自动复制并生成二维码</span></div>
          <div class="c-addr">
            <div class="c-addr-item">
              <div class="c-addr-row">
                <span class="c-addr-type">自适应</span>
                <a class="c-addr-url" href="javascript:void(0)" onclick="copyToClipboard(${jsAttrString(subUrlBase + '?sub')},'qrcode_0')">${htmlEscape(subUrlBase)}</a>
                <button class="c-copy" type="button" aria-label="复制自适应订阅地址" onclick="copyToClipboard(${jsAttrString(subUrlBase + '?sub')},'qrcode_0')"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="8" y="8" width="11" height="11" rx="2"/><path d="M16 8V6.5A1.5 1.5 0 0 0 14.5 5h-8A1.5 1.5 0 0 0 5 6.5v8A1.5 1.5 0 0 0 6.5 16H8"/></svg></button>
              </div>
              <div id="qrcode_0" class="qr-box"></div>
            </div>
            <div class="c-addr-item">
              <div class="c-addr-row">
                <span class="c-addr-type">Base64</span>
                <a class="c-addr-url" href="javascript:void(0)" onclick="copyToClipboard(${jsAttrString(subUrlBase + '?b64')},'qrcode_1')">${htmlEscape(subUrlBase)}?b64</a>
                <button class="c-copy" type="button" aria-label="复制 Base64 订阅地址" onclick="copyToClipboard(${jsAttrString(subUrlBase + '?b64')},'qrcode_1')"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="8" y="8" width="11" height="11" rx="2"/><path d="M16 8V6.5A1.5 1.5 0 0 0 14.5 5h-8A1.5 1.5 0 0 0 5 6.5v8A1.5 1.5 0 0 0 6.5 16H8"/></svg></button>
              </div>
              <div id="qrcode_1" class="qr-box"></div>
            </div>
            <div class="c-addr-item">
              <div class="c-addr-row">
                <span class="c-addr-type">Clash</span>
                <a class="c-addr-url" href="javascript:void(0)" onclick="copyToClipboard(${jsAttrString(subUrlBase + '?clash')},'qrcode_2')">${htmlEscape(subUrlBase)}?clash</a>
                <button class="c-copy" type="button" aria-label="复制 Clash 订阅地址" onclick="copyToClipboard(${jsAttrString(subUrlBase + '?clash')},'qrcode_2')"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="8" y="8" width="11" height="11" rx="2"/><path d="M16 8V6.5A1.5 1.5 0 0 0 14.5 5h-8A1.5 1.5 0 0 0 5 6.5v8A1.5 1.5 0 0 0 6.5 16H8"/></svg></button>
              </div>
              <div id="qrcode_2" class="qr-box"></div>
            </div>
            <div class="c-addr-item">
              <div class="c-addr-row">
                <span class="c-addr-type">Sing-box</span>
                <a class="c-addr-url" href="javascript:void(0)" onclick="copyToClipboard(${jsAttrString(subUrlBase + '?sb')},'qrcode_3')">${htmlEscape(subUrlBase)}?sb</a>
                <button class="c-copy" type="button" aria-label="复制 Sing-box 订阅地址" onclick="copyToClipboard(${jsAttrString(subUrlBase + '?sb')},'qrcode_3')"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="8" y="8" width="11" height="11" rx="2"/><path d="M16 8V6.5A1.5 1.5 0 0 0 14.5 5h-8A1.5 1.5 0 0 0 5 6.5v8A1.5 1.5 0 0 0 6.5 16H8"/></svg></button>
              </div>
              <div id="qrcode_3" class="qr-box"></div>
            </div>
            <div class="c-addr-item">
              <div class="c-addr-row">
                <span class="c-addr-type">Surge</span>
                <a class="c-addr-url" href="javascript:void(0)" onclick="copyToClipboard(${jsAttrString(subUrlBase + '?surge')},'qrcode_4')">${htmlEscape(subUrlBase)}?surge</a>
                <button class="c-copy" type="button" aria-label="复制 Surge 订阅地址" onclick="copyToClipboard(${jsAttrString(subUrlBase + '?surge')},'qrcode_4')"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="8" y="8" width="11" height="11" rx="2"/><path d="M16 8V6.5A1.5 1.5 0 0 0 14.5 5h-8A1.5 1.5 0 0 0 5 6.5v8A1.5 1.5 0 0 0 6.5 16H8"/></svg></button>
              </div>
              <div id="qrcode_4" class="qr-box"></div>
            </div>
            <div class="c-addr-item">
              <div class="c-addr-row">
                <span class="c-addr-type">Loon</span>
                <a class="c-addr-url" href="javascript:void(0)" onclick="copyToClipboard(${jsAttrString(subUrlBase + '?loon')},'qrcode_5')">${htmlEscape(subUrlBase)}?loon</a>
                <button class="c-copy" type="button" aria-label="复制 Loon 订阅地址" onclick="copyToClipboard(${jsAttrString(subUrlBase + '?loon')},'qrcode_5')"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="8" y="8" width="11" height="11" rx="2"/><path d="M16 8V6.5A1.5 1.5 0 0 0 14.5 5h-8A1.5 1.5 0 0 0 5 6.5v8A1.5 1.5 0 0 0 6.5 16H8"/></svg></button>
              </div>
              <div id="qrcode_5" class="qr-box"></div>
            </div>
          </div>
          <div class="sub-name-panel" id="subNamePanel">
            <div class="c-subhead"><h3>导入后显示名称</h3><span id="subNameStatus" class="c-status">读取中...</span></div>
            <div class="sub-name-row">
              <input id="subNameInput" class="sub-name-input" type="text" maxlength="48" placeholder="默认：${htmlEscape(url.hostname)}" autocomplete="off" spellcheck="false" onkeydown="if(event.key==='Enter'){event.preventDefault();saveSubName(document.getElementById('subNameSaveBtn'));}">
              <button type="button" class="save-btn sub-name-btn" id="subNameSaveBtn" onclick="saveSubName(this)">保存</button>
              <button type="button" class="back-btn sub-name-btn" id="subNameResetBtn" onclick="resetSubName(this)">恢复默认</button>
            </div>
            <p class="c-help">只影响订阅导入 Clash / FlClash / Sing-box 等软件后显示的名称，不改订阅内容；留空或恢复默认会使用站点域名 <strong>${htmlEscape(url.hostname)}</strong>。</p>
          </div>
          <div class="guest-toggle-row">
            <button type="button" class="c-link" id="noticeToggle" onclick="toggleNotice()">查看访客订阅∨</button>
            <span>仅含订阅功能，无法查看配置</span>
          </div>
          <div id="noticeContent" class="notice-content" style="display: none;">
            <div class="guest-note">GUEST（访客订阅 TOKEN）: <strong>${htmlEscape(guest)}</strong></div>
            <div class="c-addr-item">
              <div class="c-addr-row">
                <span class="c-addr-type">自适应</span>
                <a class="c-addr-url" href="javascript:void(0)" onclick="copyToClipboard(${jsAttrString(guestUrlBase)},'guest_0')">${htmlEscape(guestUrlBase)}</a>
                <button class="c-copy" type="button" aria-label="复制访客自适应订阅地址" onclick="copyToClipboard(${jsAttrString(guestUrlBase)},'guest_0')"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="8" y="8" width="11" height="11" rx="2"/><path d="M16 8V6.5A1.5 1.5 0 0 0 14.5 5h-8A1.5 1.5 0 0 0 5 6.5v8A1.5 1.5 0 0 0 6.5 16H8"/></svg></button>
              </div>
              <div id="guest_0" class="qr-box"></div>
            </div>
            <div class="c-addr-item">
              <div class="c-addr-row">
                <span class="c-addr-type">Base64</span>
                <a class="c-addr-url" href="javascript:void(0)" onclick="copyToClipboard(${jsAttrString(guestUrlBase + '&b64')},'guest_1')">${htmlEscape(guestUrlBase)}&amp;b64</a>
                <button class="c-copy" type="button" aria-label="复制访客 Base64 订阅地址" onclick="copyToClipboard(${jsAttrString(guestUrlBase + '&b64')},'guest_1')"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="8" y="8" width="11" height="11" rx="2"/><path d="M16 8V6.5A1.5 1.5 0 0 0 14.5 5h-8A1.5 1.5 0 0 0 5 6.5v8A1.5 1.5 0 0 0 6.5 16H8"/></svg></button>
              </div>
              <div id="guest_1" class="qr-box"></div>
            </div>
            <div class="c-addr-item">
              <div class="c-addr-row">
                <span class="c-addr-type">Clash</span>
                <a class="c-addr-url" href="javascript:void(0)" onclick="copyToClipboard(${jsAttrString(guestUrlBase + '&clash')},'guest_2')">${htmlEscape(guestUrlBase)}&amp;clash</a>
                <button class="c-copy" type="button" aria-label="复制访客 Clash 订阅地址" onclick="copyToClipboard(${jsAttrString(guestUrlBase + '&clash')},'guest_2')"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="8" y="8" width="11" height="11" rx="2"/><path d="M16 8V6.5A1.5 1.5 0 0 0 14.5 5h-8A1.5 1.5 0 0 0 5 6.5v8A1.5 1.5 0 0 0 6.5 16H8"/></svg></button>
              </div>
              <div id="guest_2" class="qr-box"></div>
            </div>
            <div class="c-addr-item">
              <div class="c-addr-row">
                <span class="c-addr-type">Sing-box</span>
                <a class="c-addr-url" href="javascript:void(0)" onclick="copyToClipboard(${jsAttrString(guestUrlBase + '&sb')},'guest_3')">${htmlEscape(guestUrlBase)}&amp;sb</a>
                <button class="c-copy" type="button" aria-label="复制访客 Sing-box 订阅地址" onclick="copyToClipboard(${jsAttrString(guestUrlBase + '&sb')},'guest_3')"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="8" y="8" width="11" height="11" rx="2"/><path d="M16 8V6.5A1.5 1.5 0 0 0 14.5 5h-8A1.5 1.5 0 0 0 5 6.5v8A1.5 1.5 0 0 0 6.5 16H8"/></svg></button>
              </div>
              <div id="guest_3" class="qr-box"></div>
            </div>
            <div class="c-addr-item">
              <div class="c-addr-row">
                <span class="c-addr-type">Surge</span>
                <a class="c-addr-url" href="javascript:void(0)" onclick="copyToClipboard(${jsAttrString(guestUrlBase + '&surge')},'guest_4')">${htmlEscape(guestUrlBase)}&amp;surge</a>
                <button class="c-copy" type="button" aria-label="复制访客 Surge 订阅地址" onclick="copyToClipboard(${jsAttrString(guestUrlBase + '&surge')},'guest_4')"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="8" y="8" width="11" height="11" rx="2"/><path d="M16 8V6.5A1.5 1.5 0 0 0 14.5 5h-8A1.5 1.5 0 0 0 5 6.5v8A1.5 1.5 0 0 0 6.5 16H8"/></svg></button>
              </div>
              <div id="guest_4" class="qr-box"></div>
            </div>
            <div class="c-addr-item">
              <div class="c-addr-row">
                <span class="c-addr-type">Loon</span>
                <a class="c-addr-url" href="javascript:void(0)" onclick="copyToClipboard(${jsAttrString(guestUrlBase + '&loon')},'guest_5')">${htmlEscape(guestUrlBase)}&amp;loon</a>
                <button class="c-copy" type="button" aria-label="复制访客 Loon 订阅地址" onclick="copyToClipboard(${jsAttrString(guestUrlBase + '&loon')},'guest_5')"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="8" y="8" width="11" height="11" rx="2"/><path d="M16 8V6.5A1.5 1.5 0 0 0 14.5 5h-8A1.5 1.5 0 0 0 5 6.5v8A1.5 1.5 0 0 0 6.5 16H8"/></svg></button>
              </div>
              <div id="guest_5" class="qr-box"></div>
            </div>
          </div>
        </section>

        <section>
          <div class="c-sec-head"><h2>转换与筛选</h2><span>当前运行配置</span></div>
          <div>
            <div class="c-kv"><span>订阅转换后端</span><b>${getSubApiBinding(env) ? 'Personal SubAPI（内部 Service Binding）' : (subConverter ? `${subProtocol}://${subConverter}（外部回退）` : '未绑定内部 SubAPI')}</b></div>
            <div class="c-kv"><span>转换配置</span><b>${htmlEscape(activeSubConfig)}${getSubApiBinding(env) ? '（内置 VFS）' : ''}</b></div>
            <div class="c-kv"><span>PassWall 专用模式</span><b>${isPassWallMode(env) ? '已开启' : '未开启'}</b></div>
          </div>
          ${isPassWallMode(env) ? `<div class="c-banner">PassWall 专用站点：所有订阅地址均只输出 PassWall 通用 Base64 节点订阅，不输出 Clash 配置。</div>` : ''}
        </section>

        <section>
          <div class="c-sec-head"><h2>访问信息</h2><span>当前会话</span></div>
          <div class="c-kv c-kv-col">
            <span>User-Agent</span>
            <small>${request.headers.get('User-Agent')}</small>
          </div>
        </section>
      </aside>
    </div>

    <section class="c-section cf-section" id="custom-config">
      <div class="c-sec-head"><h2>自定义规则集</h2><span>ACL4SSR Online Full · 规则集 + 自定义策略组</span></div>
      <div class="cf-status-strip">
        <div class="cf-status-main">
          <span class="cf-status-dot off" id="cfStatusDot"></span>
          <div class="cf-status-text">
            <b id="cfStatusTitle">正在读取自定义配置…</b>
            <small id="cfStatusPath">--</small>
          </div>
        </div>
        <span class="cf-status-pill disabled" id="cfStatusPill">读取中</span>
      </div>
      <div class="cf-layout">
        <div class="cf-main">
          <div class="cf-toolbar">
            <button type="button" class="back-btn cf-small" onclick="cfSetAllCats(true)">全部开启</button>
            <button type="button" class="back-btn cf-small" onclick="cfSetAllCats(false)">全部关闭</button>
            <button type="button" class="back-btn cf-small" onclick="cfResetDefault()">恢复 Full 默认</button>
            <button type="button" class="back-btn cf-small cf-add-custom" onclick="cfOpenCustomDialog()">＋ 新建策略组</button>
            <span class="cf-flex"></span>
            <button type="button" class="back-btn cf-small" onclick="cfToggleCode()">预览生成的 INI</button>
            <button type="button" class="back-btn cf-small" id="cfDisableBtn" onclick="cfDisable(this)">停用并恢复默认</button>
            <button type="button" class="save-btn cf-small" id="cfSaveBtn" onclick="cfSave(this)">保存并启用</button>
          </div>
          <div class="cf-hint"><i></i><span>Clash 按从上到下匹配，按住左侧手柄可拖动调整顺序；自定义策略组同样可拖动排序，关闭后自动移到末尾“未开启”区域，“漏网之鱼”始终兜底。</span><span class="cf-count" id="cfCount">—</span></div>
          <div class="cf-list-block">
            <div class="cf-list-head"><span>已开启规则集</span><small>从上往下依次匹配，越靠前越优先</small></div>
            <div class="cf-group-list" id="cfGroupList"></div>
          </div>
          <div class="cf-list-block cf-disabled-block">
            <div class="cf-list-head"><span>未开启</span><small>关闭的规则集不会写入配置</small></div>
            <div class="cf-group-list cf-disabled-list" id="cfDisabledList"></div>
          </div>
          <div class="cf-code-wrap" id="cfCodeWrap">
            <div class="cf-code-head"><b>生成的配置片段（仅展示规则区）</b><span id="cfCodeMeta"></span></div>
            <pre class="cf-code" id="cfCode"></pre>
          </div>
          <div class="cf-banner" id="cfLoadError" style="display:none"></div>
        </div>
        <aside class="cf-aside">
          <div class="cf-stage">
            <div class="cf-stage-head"><span>FLClash 风格预览</span><span>实时联动</span></div>
            <div class="cf-phone"><div class="cf-screen">
              <div class="cf-top">
                <div class="cf-top-row"><div class="cf-brand"><span class="cf-logo">F</span><div><b>FLClash</b><small>订阅配置预览</small></div></div><span class="cf-live">LIVE</span></div>
                <div class="cf-sub" id="cfFcSub">订阅配置 · ACL4SSR Full 自定义</div>
                <div class="cf-stats">
                  <div class="cf-stat"><b id="cfFcRules">--</b><span>生效规则</span></div>
                  <div class="cf-stat"><b id="cfFcCats">--</b><span>开启大类</span></div>
                  <div class="cf-stat"><b id="cfFcGroups">--</b><span>命中分组</span></div>
                </div>
              </div>
              <div class="cf-fc-tabs"><button type="button" class="active" data-fc="rules" onclick="cfSetFcTab('rules')">规则</button><button type="button" data-fc="groups" onclick="cfSetFcTab('groups')">策略组</button></div>
              <div class="cf-fc-body"><div id="cfFcRulesPane"></div><div id="cfFcGroupsPane" style="display:none"></div></div>
              <div class="cf-fc-bottom"><span class="active">◈ 规则</span><span>◉ 代理</span><span>⚙ 配置</span></div>
            </div></div>
            <p class="cf-side-note">预览展示当前勾选会真正进入转换的规则与命中分组；修改左侧大类开关或 list 勾选会实时增减，<code>FINAL</code> 固定保留。</p>
          </div>
        </aside>
      </div>
    </section>
  </main>

  <footer class="c-admin-foot">
    <div class="c-wrap"><span>ProxyTide · 管理控制台</span><span>受密码保护</span></div>
  </footer>

  <div id="passwordPanel" style="display:none;">
    <div class="c-modal" role="dialog" aria-modal="true" aria-labelledby="pwTitle">
      <div class="c-modal-head">
        <p class="kicker">安全设置 · 02</p>
        <button class="c-modal-close" type="button" onclick="togglePasswordPanel()" aria-label="关闭">×</button>
      </div>
      <h3 id="pwTitle">修改管理密码</h3>
      <p class="c-modal-sub">修改后立即生效，旧登录会话会失效，当前浏览器会自动保持登录。</p>
      <div class="c-field"><label for="pwCurrent">当前密码</label><input type="password" id="pwCurrent" placeholder="请输入当前密码" autocomplete="current-password"></div>
      <div class="c-field"><label for="pwNew">新密码</label><input type="password" id="pwNew" placeholder="6–128 位" autocomplete="new-password"></div>
      <div class="c-field"><label for="pwConfirm">确认新密码</label><input type="password" id="pwConfirm" placeholder="再次输入新密码" autocomplete="new-password"></div>
      <div class="c-modal-foot">
        <span id="pwStatus" class="c-status"></span>
        <div class="c-modal-actions">
          <button type="button" class="c-btn-ghost" onclick="togglePasswordPanel()">取消</button>
          <button type="button" class="save-btn" id="pwSaveBtn" onclick="changeAdminPassword(this)">保存新密码</button>
        </div>
      </div>
    </div>
  </div>
  <div id="cfCustomPanel" style="display:none;">
    <div class="c-modal cf-custom-modal" role="dialog" aria-modal="true" aria-labelledby="cfCustomTitle">
      <div class="c-modal-head">
        <p class="kicker">自定义策略组</p>
        <button class="c-modal-close" type="button" onclick="cfCloseCustomDialog()" aria-label="关闭">×</button>
      </div>
      <h3 id="cfCustomTitle">新建自定义策略组</h3>
      <p class="c-modal-sub">自定义策略组会作为可选代理分组写入配置，并出现在列表中，可与其它规则集一起上下拖动调整顺序。</p>
      <div class="cf-custom-form-row">
        <div class="c-field cf-icon-field"><label for="cfCustomIcon">图标（可选）</label><div class="cf-icon-row"><input type="text" id="cfCustomIcon" maxlength="16" placeholder="例如 🎬" autocomplete="off" oninput="cfSyncIconPickerSelection()"><button type="button" class="cf-icon-pick-btn" id="cfCustomIconPickBtn" onclick="cfToggleIconPicker()" aria-expanded="false" aria-controls="cfCustomIconPicker">😀 选择图标</button></div><div class="cf-icon-picker" id="cfCustomIconPicker" role="listbox" aria-label="选择图标"></div></div>
        <div class="c-field"><label for="cfCustomName">策略组名称</label><input type="text" id="cfCustomName" maxlength="40" placeholder="例如 我的流媒体" autocomplete="off"></div>
      </div>
      <div class="c-field">
        <label for="cfCustomRules">策略组内容（每行一条规则）</label>
        <textarea id="cfCustomRules" spellcheck="false" placeholder="DOMAIN-SUFFIX,example.com&#10;DOMAIN-KEYWORD,openai"></textarea>
      </div>
      <p class="cf-custom-tip">仅支持 <code>DOMAIN-KEYWORD</code> 与 <code>DOMAIN-SUFFIX</code>，换行一次视作一条完整规则，例如 <code>DOMAIN-SUFFIX,example.com</code>，空行会自动忽略。</p>
      <div class="cf-custom-error" id="cfCustomError"></div>
      <div class="c-modal-foot">
        <span class="c-status" id="cfCustomStatus"></span>
        <div class="c-modal-actions">
          <button type="button" class="c-btn-ghost" onclick="cfCloseCustomDialog()">取消</button>
          <button type="button" class="save-btn" id="cfCustomSaveBtn" onclick="cfSaveCustomDialog(this)">添加并插入列表</button>
        </div>
      </div>
    </div>
  </div>
  <div id="toast" class="c-toast" role="status" aria-live="polite"></div>
</div>
					<script>
					let regionData = null;
					let regionBaselineCodes = null;
					let sourceRegionBaseline = {};
					let sourceSavedContent = null;
					let subNameBaseline = null;
					let saveAllRunning = false;
					function adminNormCodes(list) {
						const out = [];
						(Array.isArray(list) ? list : []).forEach(function (v) {
							const code = String(v || '').trim();
							if (code && out.indexOf(code) === -1) out.push(code);
						});
						out.sort();
						return out;
					}
					function adminSameCodes(a, b) {
						const x = adminNormCodes(a);
						const y = adminNormCodes(b);
						if (x.length !== y.length) return false;
						for (let i = 0; i < x.length; i++) if (x[i] !== y[i]) return false;
						return true;
					}
					function adminCheckedCodes(scope, selector) {
						if (!scope) return [];
						const codes = [];
						scope.querySelectorAll(selector).forEach(function (cb) { if (cb.checked) codes.push(cb.value); });
						return adminNormCodes(codes);
					}
					function adminDefaultRegionsDirty() {
						if (!regionData || !Array.isArray(regionBaselineCodes)) return false;
						const list = document.getElementById('regionList');
						if (!list) return false;
						return !adminSameCodes(adminCheckedCodes(list, '.region-checkbox'), regionBaselineCodes);
					}
					function adminDirtySourceRegions() {
						const out = [];
						const list = document.getElementById('sourceRegionList');
						if (!list) return out;
						list.querySelectorAll('[data-source-card]').forEach(function (card) {
							const key = card.getAttribute('data-source-card');
							const base = sourceRegionBaseline[key];
							if (!base) return;
							const input = card.querySelector('.source-alias-input');
							const alias = input ? String(input.value || '').trim().slice(0, 60) : '';
							const codes = adminCheckedCodes(card, '.source-region-checkbox');
							const regionsChanged = !adminSameCodes(codes, base.codes);
							const aliasChanged = alias !== base.alias;
							if (!aliasChanged && !regionsChanged) return;
							const boxes = Array.from(card.querySelectorAll('.source-region-checkbox'));
							let allSelected;
							if (!regionsChanged) allSelected = !!base.allSelected;
							else allSelected = boxes.length > 0 && boxes.every(function (cb) { return cb.checked; });
							out.push({ key: key, alias: alias, codes: codes, allSelected: allSelected, card: card });
						});
						return out;
					}
					function adminSubNameDirty() {
						if (subNameBaseline === null) return false;
						const input = document.getElementById('subNameInput');
						if (!input) return false;
						return String(input.value || '').trim() !== String(subNameBaseline || '').trim();
					}
					function adminSourceContentDirty() {
						const ta = document.getElementById('content');
						if (!ta || sourceSavedContent === null) return false;
						let val = ta.value || '';
						const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent);
						if (!isIOS) val = val.replace(/：/g, ':');
						return val !== sourceSavedContent;
					}
					function addRegionCheckbox(code, label, count, checked) {
						const list = document.getElementById('regionList');
						if (!list) return;
						const wrap = document.createElement('label');
						wrap.style.display = 'inline-flex';
						wrap.style.alignItems = 'center';
						wrap.style.gap = '4px';
						const cb = document.createElement('input');
						cb.type = 'checkbox';
						cb.className = 'region-checkbox';
						cb.value = code;
						cb.checked = !!checked;
						wrap.appendChild(cb);
						const text = document.createElement('span');
						text.textContent = label + ' (' + count + ')';
						wrap.appendChild(text);
						list.appendChild(wrap);
					}
					function addSourceRegionCheckbox(container, sourceKey, code, label, count, checked) {
						const wrap = document.createElement('label');
						wrap.style.display = 'inline-flex';
						wrap.style.alignItems = 'center';
						wrap.style.gap = '4px';
						const cb = document.createElement('input');
						cb.type = 'checkbox';
						cb.className = 'source-region-checkbox';
						cb.dataset.sourceKey = sourceKey;
						cb.value = code;
						cb.checked = !!checked;
						wrap.appendChild(cb);
						const text = document.createElement('span');
						text.textContent = label + ' (' + count + ')';
						wrap.appendChild(text);
						container.appendChild(wrap);
					}
					function formatDirectFailureText(src) {
							const code = String(src && src.directCode || '').trim();
							const err = String(src && src.directError || '直连失败').trim();
							return (code && !err.includes(code) ? code + ' · ' : '') + err;
						}
						function renderSourceRegions(sources) {
						const list = document.getElementById('sourceRegionList');
						const status = document.getElementById('sourceRegionStatus');
						if (!list) return;
						sourceRegionBaseline = {};
						list.textContent = '';
						if (!Array.isArray(sources) || !sources.length) {
							const empty = document.createElement('span');
							empty.textContent = '当前没有检测到 HTTP 订阅源（只有自有节点）';
							empty.style.color = '#666';
							list.appendChild(empty);
							if (status) status.textContent = '';
							return;
						}
						if (status) status.textContent = '共 ' + sources.length + ' 个机场/订阅源';
						for (const src of sources) {
							const key = String(src.key || '');
							const card = document.createElement('div');
							card.dataset.sourceCard = key;
							card.className = 'source-card';
							card.style.border = '1px solid #d0d7de';
							card.style.borderRadius = '6px';
							card.style.padding = '8px 10px';
							card.style.background = '#fff';
							card.style.display = 'flex';
							card.style.flexDirection = 'column';
							card.style.gap = '6px';
							const head = document.createElement('div');
							head.style.display = 'flex';
							head.style.flexWrap = 'wrap';
							head.style.alignItems = 'center';
							head.style.gap = '8px';
							const aliasLabel = document.createElement('label');
							aliasLabel.style.display = 'inline-flex';
							aliasLabel.style.alignItems = 'center';
							aliasLabel.style.gap = '4px';
							aliasLabel.appendChild(document.createTextNode('别名：'));
							const aliasInput = document.createElement('input');
							aliasInput.type = 'text';
							aliasInput.className = 'source-alias-input';
							aliasInput.dataset.sourceKey = key;
							aliasInput.maxLength = 60;
							aliasInput.value = src.alias || src.defaultAlias || key;
							aliasInput.style.width = '150px';
							aliasInput.style.padding = '3px 6px';
							aliasInput.style.border = '1px solid #bbb';
							aliasInput.style.borderRadius = '4px';
							aliasInput.style.fontSize = '13px';
							aliasLabel.appendChild(aliasInput);
							head.appendChild(aliasLabel);
							const meta = document.createElement('span');
							meta.className = 'source-meta';
							meta.style.fontSize = '12px';
							meta.style.color = '#555';
							const hosts = Array.isArray(src.hosts) && src.hosts.length ? src.hosts.join(' / ') : key;
							meta.textContent = hosts + ' · ' + (Number(src.totalNodes) || 0) + ' 个节点' + (src.custom ? ' · 已独立设置' : ' · 未单独设置，跟随默认');
							head.appendChild(meta);
							const btnAll = document.createElement('button');
							btnAll.type = 'button';
							btnAll.className = 'back-btn';
							btnAll.textContent = '全选';
							btnAll.style.padding = '3px 10px';
							btnAll.style.fontSize = '12px';
							btnAll.addEventListener('click', function () {
								card.querySelectorAll('.source-region-checkbox').forEach(cb => { cb.checked = true; });
							});
							head.appendChild(btnAll);
							const btnSave = document.createElement('button');
							btnSave.type = 'button';
							btnSave.className = 'save-btn';
							btnSave.textContent = '确定保存';
							btnSave.style.padding = '3px 10px';
							btnSave.style.fontSize = '12px';
							btnSave.addEventListener('click', function () { saveSourceRegions(key, btnSave); });
							head.appendChild(btnSave);
							if (src.custom) {
								const btnClear = document.createElement('button');
								btnClear.type = 'button';
								btnClear.className = 'back-btn';
								btnClear.textContent = '恢复跟随默认';
								btnClear.style.padding = '3px 10px';
								btnClear.style.fontSize = '12px';
								btnClear.addEventListener('click', function () { clearSourceRegions(key, btnClear); });
								head.appendChild(btnClear);
							}
							const saveStatus = document.createElement('span');
							saveStatus.className = 'source-save-status';
							saveStatus.dataset.sourceStatus = key;
							saveStatus.style.fontSize = '12px';
							saveStatus.style.color = '#666';
							head.appendChild(saveStatus);
							card.appendChild(head);
							const fetchLine = document.createElement('div');
							fetchLine.className = 'source-fetch';
							fetchLine.style.display = 'flex';
							fetchLine.style.flexWrap = 'wrap';
							fetchLine.style.alignItems = 'center';
							fetchLine.style.gap = '6px 8px';
							fetchLine.style.fontSize = '12px';
							fetchLine.style.lineHeight = '1.65';
							const fetchBadge = document.createElement('span');
							fetchBadge.style.display = 'inline-flex';
							fetchBadge.style.alignItems = 'center';
							fetchBadge.style.padding = '2px 8px';
							fetchBadge.style.borderRadius = '999px';
							fetchBadge.style.fontSize = '11.5px';
							fetchBadge.style.fontWeight = '600';
							fetchBadge.style.whiteSpace = 'nowrap';
							if (src.via === 'relay') {
								fetchBadge.textContent = '经 VPS 中转';
								fetchBadge.style.background = '#fff4e5';
								fetchBadge.style.color = '#9a3412';
								fetchBadge.style.border = '1px solid #f0c99b';
								fetchLine.appendChild(fetchBadge);
								const fetchDetail = document.createElement('span');
								fetchDetail.style.color = '#7c5325';
								const reasonText = src.directReason || '直连不可达';
								fetchDetail.textContent = '直连失败：' + formatDirectFailureText(src) + '｜推断：' + reasonText;
								fetchLine.appendChild(fetchDetail);
							} else if (src.via === 'direct') {
								fetchBadge.textContent = '直连正常';
								fetchBadge.style.background = '#e7f3f1';
								fetchBadge.style.color = '#0f766e';
								fetchBadge.style.border = '1px solid #b9ddd8';
								fetchLine.appendChild(fetchBadge);
							} else {
								fetchBadge.textContent = '抓取状态未知';
								fetchBadge.style.background = '#f3f4f6';
								fetchBadge.style.color = '#6b7280';
								fetchBadge.style.border = '1px solid #d1d5db';
								fetchLine.appendChild(fetchBadge);
							}
							card.appendChild(fetchLine);
							const regionsDiv = document.createElement('div');
							regionsDiv.style.display = 'flex';
							regionsDiv.style.flexWrap = 'wrap';
							regionsDiv.style.gap = '6px 14px';
							const selected = new Set(Array.isArray(src.selected) ? src.selected : []);
							const seen = new Set();
							for (const r of (Array.isArray(src.regions) ? src.regions : [])) {
								const code = String(r.code || '');
								if (!/^[A-Z]{2}$/.test(code)) continue;
								seen.add(code);
								addSourceRegionCheckbox(regionsDiv, key, code, r.label || code, Number(r.count) || 0, !!src.allSelected || selected.has(code));
							}
							if (!src.allSelected) {
								for (const code of selected) {
									if (!seen.has(code)) addSourceRegionCheckbox(regionsDiv, key, code, code + '（当前无节点）', 0, true);
								}
							}
							if (!regionsDiv.children.length) {
								const none = document.createElement('span');
								none.textContent = '没有检测到可用节点';
								none.style.color = '#666';
								regionsDiv.appendChild(none);
							}
							sourceRegionBaseline[key] = {
								alias: String(aliasInput.value || '').trim(),
								allSelected: !!src.allSelected,
								codes: adminCheckedCodes(regionsDiv, '.source-region-checkbox')
							};
							card.appendChild(regionsDiv);
							list.appendChild(card);
						}
					}
					function applyRegionData(data) {
						const status = document.getElementById('regionStatus');
						const list = document.getElementById('regionList');
						const sourceStatus = document.getElementById('sourceRegionStatus');
						if (!status || !list || !data || !data.ok) return;
						regionData = data;
						list.textContent = '';
						const regions = Array.isArray(data.regions) ? data.regions : [];
						const selected = new Set(Array.isArray(data.selected) ? data.selected : []);
						const seen = new Set();
						for (const r of regions) {
							const code = String(r.code || '');
							if (!/^[A-Z]{2}$/.test(code)) continue;
							seen.add(code);
							addRegionCheckbox(code, r.label || code, Number(r.count) || 0, !!data.allSelected || selected.has(code));
						}
						if (!data.allSelected) {
							for (const code of selected) {
								if (!seen.has(code)) addRegionCheckbox(code, code + '（当前无节点）', 0, true);
							}
						}
						if (!list.children.length) {
							const none = document.createElement('span');
							none.textContent = '没有检测到可用节点';
							none.style.color = '#666';
							list.appendChild(none);
						}
						regionBaselineCodes = adminCheckedCodes(list, '.region-checkbox');
						if (sourceStatus) sourceStatus.textContent = '';
						renderSourceRegions(data.sources || []);
						const metricNodes = document.getElementById('metricNodes');
						if (metricNodes) metricNodes.textContent = Number(data.totalNodes) || 0;
						const metricRegions = document.getElementById('metricRegions');
						if (metricRegions) metricRegions.textContent = regions.length;
						const metricNodesMeta = document.getElementById('metricNodesMeta');
						if (metricNodesMeta) metricNodesMeta.textContent = data.error ? data.error : '全部节点解析正常';
						const sourceList = Array.isArray(data.sources) ? data.sources : [];
						const metricSources = document.getElementById('metricSources');
						if (metricSources) metricSources.textContent = sourceList.length;
						const metricSourcesMeta = document.getElementById('metricSourcesMeta');
						if (metricSourcesMeta) {
							const fails = Array.isArray(data.sourceErrors) ? data.sourceErrors.length : 0;
							const relayCount = sourceList.filter(function (s) { return s.via === 'relay'; }).length;
							metricSourcesMeta.textContent = fails
								? ('有 ' + fails + ' 个订阅源抓取失败')
								: (sourceList.length
									? (relayCount ? ('直连全部正常，其中 ' + relayCount + ' 个经 VPS 中转') : '全部订阅源直连正常')
									: '仅自有节点');
							metricSourcesMeta.style.color = fails ? '#b42318' : (relayCount ? '#9a3412' : '');
						}
						let text = '共 ' + (data.totalNodes || 0) + ' 个节点，' + regions.length + ' 个地区';
						if (data.error) text += '；' + data.error;
						if (data.sourceErrors && data.sourceErrors.length) text += '；部分订阅源失败：' + data.sourceErrors.join('；');
						status.style.color = '';
						status.textContent = text;
					}
					async function loadRegions() {
						const status = document.getElementById('regionStatus');
						const list = document.getElementById('regionList');
						const sourceStatus = document.getElementById('sourceRegionStatus');
						if (!status || !list) return;
						status.style.color = '';
						status.textContent = '正在读取节点地区...';
						if (sourceStatus) sourceStatus.textContent = '加载中...';
						list.textContent = '';
						try {
							const resp = await fetch('/__regions', { cache: 'no-store' });
							const data = await resp.json().catch(() => ({ ok: false, error: '返回内容不是有效 JSON' }));
							if (!resp.ok || !data.ok) throw new Error(data.error || ('HTTP ' + resp.status));
							applyRegionData(data);
						} catch (e) {
							status.style.color = '#b42318';
							status.textContent = '读取失败：' + (e && e.message ? e.message : e);
							if (sourceStatus) sourceStatus.textContent = '读取失败';
							['metricNodes','metricRegions','metricSources'].forEach(function(id){ const el = document.getElementById(id); if (el) el.textContent = '--'; });
							const nodesMeta = document.getElementById('metricNodesMeta');
							if (nodesMeta) nodesMeta.textContent = '读取失败';
							const sourcesMeta = document.getElementById('metricSourcesMeta');
							if (sourcesMeta) { sourcesMeta.textContent = '读取失败'; sourcesMeta.style.color = '#b42318'; }
						}
					}
					function toggleAllRegions(checked) {
						const boxes = document.querySelectorAll('.region-checkbox');
						boxes.forEach(cb => { cb.checked = !!checked; });
					}
					async function saveRegions(btn, opts) {
						opts = opts || {};
						const list = document.getElementById('regionList');
						const boxes = list ? Array.from(list.querySelectorAll('.region-checkbox')) : [];
						const codes = boxes.filter(cb => cb.checked).map(cb => cb.value);
						const status = document.getElementById('regionSaveStatus');
						if (!codes.length) {
							if (status) { status.textContent = '至少选择一个地区'; status.style.color = '#b42318'; }
							if (opts.silent) throw new Error('至少选择一个地区');
							alert('至少选择一个地区');
							return false;
						}
						const allSelected = boxes.length > 0 && boxes.every(cb => cb.checked);
						if (btn) { btn.disabled = true; btn.textContent = '保存中...'; }
						if (status) { status.style.color = '#666'; status.textContent = '正在保存...'; }
						try {
							const resp = await fetch('/__regions', {
								method: 'POST',
								headers: { 'Content-Type': 'application/json' },
								body: JSON.stringify(allSelected ? { all: true } : { selected: codes })
							});
							const data = await resp.json().catch(() => ({ ok: false, error: '返回内容不是有效 JSON' }));
							if (!resp.ok || !data.ok) throw new Error(data.error || ('HTTP ' + resp.status));
							if (regionData) {
								regionData.allSelected = !!data.allSelected;
								regionData.selected = Array.isArray(data.selected) ? data.selected : (allSelected ? codes : codes);
							}
							regionBaselineCodes = adminNormCodes(codes);
							if (status) {
								status.style.color = '#067647';
								status.textContent = allSelected ? '已保存：全选（所有地区）' : '已保存：' + codes.join(', ');
							}
							return true;
						} catch (e) {
							if (status) { status.style.color = '#b42318'; status.textContent = '保存失败：' + (e && e.message ? e.message : e); }
							if (opts.silent) throw e;
							return false;
						} finally {
							if (btn) { btn.disabled = false; btn.textContent = '保存默认地区'; }
						}
					}
					async function saveSourceRegions(sourceKey, btn, opts) {
						opts = opts || {};
						const card = btn && btn.closest ? btn.closest('[data-source-card]') : (opts.card || document.querySelector('[data-source-card="' + sourceKey + '"]'));
						const scope = card || document;
						const boxes = Array.from(scope.querySelectorAll('.source-region-checkbox'));
						const codes = Array.isArray(opts.codes) ? opts.codes.slice() : boxes.filter(cb => cb.checked).map(cb => cb.value);
						const aliasInput = scope.querySelector('.source-alias-input');
						const alias = aliasInput ? String(aliasInput.value || '').trim().slice(0, 60) : '';
						const status = scope.querySelector('[data-source-status]');
						const allSelected = opts.allSelected !== undefined ? !!opts.allSelected : (boxes.length > 0 && boxes.every(cb => cb.checked));
						if (!allSelected && !codes.length) {
							if (status) { status.style.color = '#b42318'; status.textContent = '至少选择一个地区'; }
							if (opts.silent) throw new Error('至少选择一个地区');
							return false;
						}
						if (btn) { btn.disabled = true; btn.textContent = '保存中...'; }
						if (status) { status.style.color = '#666'; status.textContent = '正在保存...'; }
						try {
							const resp = await fetch('/__regions', {
								method: 'POST',
								headers: { 'Content-Type': 'application/json' },
								body: JSON.stringify({ sourceKey: sourceKey, alias: alias, all: allSelected, selected: codes })
							});
							const data = await resp.json().catch(() => ({ ok: false, error: '返回内容不是有效 JSON' }));
							if (!resp.ok || !data.ok) throw new Error(data.error || ('HTTP ' + resp.status));
							if (aliasInput) aliasInput.value = alias;
							sourceRegionBaseline[sourceKey] = { alias: alias, allSelected: allSelected, codes: adminNormCodes(allSelected ? boxes.map(cb => cb.value) : codes) };
							if (regionData && Array.isArray(regionData.sources)) {
								const src = regionData.sources.find(s => s.key === sourceKey);
								if (src) {
									src.alias = data.alias || alias || src.defaultAlias || src.key;
									src.custom = true;
									src.allSelected = !!data.allSelected;
									src.selected = Array.isArray(data.selected) ? data.selected : (allSelected ? codes : codes);
								}
							}
							if (status) {
								status.style.color = '#067647';
								status.textContent = allSelected ? '已保存：全选（所有地区）' : '已保存：' + codes.join(', ');
							}
							if (card) {
								const meta = card.querySelector('.source-meta');
								if (meta && !meta.textContent.includes('已独立设置')) meta.textContent = meta.textContent.replace('未单独设置，跟随默认', '已独立设置');
								let btnClear = card.querySelector('.source-clear-btn');
								if (!btnClear) {
									btnClear = document.createElement('button');
									btnClear.type = 'button';
									btnClear.className = 'back-btn source-clear-btn';
									btnClear.textContent = '恢复跟随默认';
									btnClear.style.padding = '3px 10px';
									btnClear.style.fontSize = '12px';
									btnClear.addEventListener('click', function () { clearSourceRegions(sourceKey, btnClear); });
									const statusEl = card.querySelector('.source-save-status');
									if (statusEl && statusEl.parentNode) statusEl.parentNode.insertBefore(btnClear, statusEl);
								}
							}
							return true;
						} catch (e) {
							if (status) { status.style.color = '#b42318'; status.textContent = '保存失败：' + (e && e.message ? e.message : e); }
							if (opts.silent) throw e;
							return false;
						} finally {
							if (btn) { btn.disabled = false; btn.textContent = '确定保存'; }
						}
					}
					async function clearSourceRegions(sourceKey, btn) {
						if (btn) btn.disabled = true;
						try {
							const resp = await fetch('/__regions', {
								method: 'POST',
								headers: { 'Content-Type': 'application/json' },
								body: JSON.stringify({ sourceKey: sourceKey, clear: true })
							});
							const data = await resp.json().catch(() => ({ ok: false, error: '返回内容不是有效 JSON' }));
							if (!resp.ok || !data.ok) throw new Error(data.error || ('HTTP ' + resp.status));
							await loadRegions();
						} catch (e) {
							if (btn) btn.disabled = false;
							alert('恢复默认失败：' + (e && e.message ? e.message : e));
						}
					}
					document.addEventListener('DOMContentLoaded', function () { loadRegions(); renderDiagCooldown(Date.now()); });
					
					const DIAG_COOLDOWN_MS = 30000;
					let diagChecking = false;
					let diagCooldownTimer = null;
					function getDiagLastAt() {
						try { return Number(localStorage.getItem('cfsubDiagLastAt') || 0) || 0; } catch (_) { return 0; }
					}
					function setDiagLastAt(ts) {
						try { localStorage.setItem('cfsubDiagLastAt', String(ts)); } catch (_) {}
					}
					function renderDiagCooldown(now) {
						const btn = document.getElementById('diagBtn');
						if (!btn || diagChecking) return;
						const last = getDiagLastAt();
						const remain = Math.ceil((last + DIAG_COOLDOWN_MS - now) / 1000);
						if (remain > 0) {
							btn.disabled = true;
							btn.textContent = '冷却中 ' + remain + 's';
							if (!diagCooldownTimer) {
								diagCooldownTimer = setInterval(function () {
									const n = Date.now();
									const r = Math.ceil((getDiagLastAt() + DIAG_COOLDOWN_MS - n) / 1000);
									if (r <= 0) {
										clearInterval(diagCooldownTimer);
										diagCooldownTimer = null;
										const b = document.getElementById('diagBtn');
										if (b) { b.disabled = false; b.textContent = '检测订阅源'; }
									} else {
										renderDiagCooldown(n);
									}
								}, 500);
							}
						} else {
							if (diagCooldownTimer) { clearInterval(diagCooldownTimer); diagCooldownTimer = null; }
							btn.disabled = false;
							btn.textContent = '检测订阅源';
						}
					}
					async function checkSources(btn) {
						if (diagChecking) return;
						const box = document.getElementById('sourceDiag');
						if (!box) return;
						const now = Date.now();
						const last = getDiagLastAt();
						if (last > 0 && now - last < DIAG_COOLDOWN_MS) { renderDiagCooldown(now); return; }
						diagChecking = true;
						setDiagLastAt(now);
						if (btn) { btn.disabled = true; btn.textContent = '检测中...'; }
						box.style.color = '';
						box.textContent = '正在抓取并识别订阅源，请稍候...';
						try {
							const resp = await fetch('/__diag', { cache: 'no-store' });
							const data = await resp.json().catch(() => ({ ok: false, error: '返回内容不是有效 JSON' }));
							if (resp.status === 429) {
								const wait = Math.max(1, Math.min(300, Number(data.retryAfter) || 30));
								setDiagLastAt(Date.now() + wait * 1000 - DIAG_COOLDOWN_MS);
								box.textContent = data.error || ('检测过于频繁，请等待 ' + wait + ' 秒后再试');
								box.style.color = '#b42318';
								return;
							}
							if (!resp.ok || !data.ok) throw new Error(data.error || ('HTTP ' + resp.status));
							if (data.region) applyRegionData(data.region);
							box.textContent = '';
							box.style.color = '';
							const summary = document.createElement('div');
							summary.textContent = '自有节点 ' + data.ownNodes + ' 个，订阅源节点 ' + data.sourceNodes + ' 个，合计 ' + data.totalNodes + ' 个' + (data.relayConfigured ? ' · VPS中转已配置' : ' · VPS中转未配置');
							summary.style.color = '#333';
							summary.style.marginBottom = '4px';
							box.appendChild(summary);
							const subapiRow = document.createElement('div');
							const subapiData = data.subapi || { ok: false, error: '未返回 SubAPI 检测结果' };
							subapiRow.textContent = subapiData.ok
								? '✓ 内部 SubAPI 转换正常'
								: ('✗ 内部 SubAPI 转换异常：' + (subapiData.error || '未知错误'));
							subapiRow.style.color = subapiData.ok ? '#067647' : '#b42318';
							subapiRow.style.marginBottom = '6px';
							box.appendChild(subapiRow);
							const metricNodes = document.getElementById('metricNodes');
							if (metricNodes) metricNodes.textContent = Number(data.totalNodes) || 0;
							const metricNodesMeta = document.getElementById('metricNodesMeta');
							if (metricNodesMeta) metricNodesMeta.textContent = '自有 ' + (Number(data.ownNodes) || 0) + ' 个 · 订阅源 ' + (Number(data.sourceNodes) || 0) + ' 个';
							const metricSources = document.getElementById('metricSources');
							const srcList = Array.isArray(data.sources) ? data.sources : [];
							if (metricSources) metricSources.textContent = srcList.length;
							const metricSourcesMeta = document.getElementById('metricSourcesMeta');
							if (metricSourcesMeta) {
								const failCount = srcList.filter(function (s) { return !s.ok; }).length;
								const relayCount = srcList.filter(function (s) { return s.ok && s.via === 'relay'; }).length;
								metricSourcesMeta.textContent = failCount
									? ('有 ' + failCount + ' 个订阅源抓取失败')
									: (srcList.length
										? (relayCount ? ('直连全部正常，其中 ' + relayCount + ' 个经 VPS 中转') : '全部订阅源直连正常')
										: '仅自有节点');
								metricSourcesMeta.style.color = failCount ? '#b42318' : (relayCount ? '#9a3412' : '');
							}
							if (!data.sources || !data.sources.length) {
								const empty = document.createElement('div');
								empty.textContent = '当前没有填写 HTTP 订阅链接，只有自有节点。';
								empty.style.color = '#666';
								box.appendChild(empty);
							} else {
								for (const src of data.sources) {
									const row = document.createElement('div');
									row.style.color = src.ok ? '#067647' : '#b42318';
									if (src.ok) {
										row.textContent = '✓ ' + (src.alias ? src.alias + '（' + src.host + '）' : src.host) + ' · ' + src.format + ' · ' + src.nodeCount + ' 个节点' + (src.via === 'relay' ? ' · 经 VPS 中转' : ' · 直连');
										if (src.via === 'relay') {
											const detail = document.createElement('div');
											detail.style.marginLeft = '16px';
											detail.style.color = '#7c5325';
											detail.style.fontSize = '12px';
											detail.textContent = '直连失败：' + formatDirectFailureText(src) + '｜推断：' + (src.directReason || '直连不可达');
											row.appendChild(detail);
										}
									} else {
										row.textContent = '✗ ' + src.host + ' · 失败：' + src.message;
									}
									box.appendChild(row);
								}
							}
						} catch (e) {
							box.textContent = '检测失败：' + (e && e.message ? e.message : e);
							box.style.color = '#b42318';
						} finally {
							diagChecking = false;
							renderDiagCooldown(Date.now());
						}
					}
					let cfState = { loaded: false, enabled: false, catalog: null, baseGroups: [], baseRules: [], customGroups: [], groups: [], rules: [], catEnabled: {}, selected: new Set(), groupOrder: [], expanded: new Set(), saved: null, defaultConfig: '', activeConfig: '', dragGroup: null, editingCustomId: null, baselineKey: null };
let cfTouchPending = null;
let cfTouchDrag = null;
let cfTouchScrollRaf = 0;
let cfTouchBound = false;
let cfSuppressClick = false;
const CF_LOCKED_GROUP = '🐟 漏网之鱼';
const CF_TAIL_GROUPS = ['🎯 全球直连', '🛑 全球拦截', '🍃 应用净化', '🐟 漏网之鱼'];
const CF_SELECTORS = ['🟥 手动选择 1', '🟦 手动选择 2', '🟩 手动选择 3'];
const CF_FORBIDDEN_CUSTOM_TOKENS = ['🚀 节点选择', '♻️ 自动选择', '🚀 手动切换', '🛑 广告拦截', '🇭🇰 香港节点', 'url-test'];
function cfEsc(value) {
	return String(value == null ? '' : value).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}
function cfIsTailName(name) {
	return CF_TAIL_GROUPS.indexOf(String(name || '')) >= 0;
}
function cfIsLockedGroup(group) {
	return !!group && (!!group.locked || cfIsTailName(group.name));
}
function cfDefaultGroupOrder() {
	const tailSet = new Set(CF_TAIL_GROUPS);
	const middle = cfState.groups.map(function (g) { return g.name; }).filter(function (n) { return !tailSet.has(n); });
	const tail = CF_TAIL_GROUPS.filter(function (n) { return cfState.groups.some(function (g) { return g.name === n; }); });
	return middle.concat(tail);
}
function cfCustomFullName(cg) {
	const icon = String(cg && cg.icon != null ? cg.icon : '').trim();
	const name = String(cg && cg.name != null ? cg.name : '').trim();
	return (icon ? icon + ' ' : '') + name;
}
function cfMakeCustomRules(cg) {
	const full = cfCustomFullName(cg);
	return (cg.rules || []).map(function (line, idx) {
		return {
			key: 'custom:' + cg.id + ':' + idx,
			group: full,
			name: line,
			path: '自定义规则 · ' + line.split(',')[0],
			value: '[]' + line,
			inline: true,
			locked: false,
			keep: false,
			custom: true,
			customGroupId: cg.id
		};
	});
}
function cfRebuildCatalog() {
	const groups = (cfState.baseGroups || []).map(function (g) { return { name: g.name, locked: !!g.locked }; });
	const rules = (cfState.baseRules || []).slice();
	(cfState.customGroups || []).forEach(function (cg) {
		const full = cfCustomFullName(cg);
		groups.push({ name: full, locked: false, custom: true, customId: cg.id, icon: cg.icon || '', label: cg.name || '', customRules: (cg.rules || []).slice() });
		cfMakeCustomRules(cg).forEach(function (r) { rules.push(r); });
	});
	cfState.groups = groups;
	cfState.rules = rules;
}
function cfFindCustomGroup(id) {
	return (cfState.customGroups || []).find(function (cg) { return cg.id === id; });
}
function cfGroupByName(name) {
	return (cfState.groups || []).find(function (g) { return g.name === name; });
}
function cfInsertGroupBeforeTail(name) {
	const tailSet = new Set(CF_TAIL_GROUPS);
	const order = cfState.groupOrder.filter(function (n) { return n !== name; });
	let pos = order.length;
	for (let i = 0; i < order.length; i++) {
		if (tailSet.has(order[i])) { pos = i; break; }
	}
	order.splice(pos, 0, name);
	cfState.groupOrder = cfCanonicalGroupOrder(order);
}
function cfNewCustomId() {
	let id = '';
	do {
		id = 'cg_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
	} while (cfFindCustomGroup(id));
	return id;
}
function cfNormalizeClientCustomGroups(list) {
	const arr = Array.isArray(list) ? list : [];
	return arr.map(function (cg) {
		return {
			id: String(cg && cg.id ? cg.id : cfNewCustomId()),
			icon: String(cg && cg.icon != null ? cg.icon : '').trim(),
			name: String(cg && cg.name != null ? cg.name : '').trim(),
			rules: (cg && Array.isArray(cg.rules) ? cg.rules : []).map(function (x) { return String(x || '').trim(); }).filter(Boolean)
		};
	}).filter(function (cg) { return cg.name && cg.rules.length; });
}
function cfCustomHasBadChar(text) {
	const s = String(text || '');
	const bt = String.fromCharCode(96);
	for (let i = 0; i < s.length; i++) {
		const code = s.charCodeAt(i);
		if (code === 44 || code === 10 || code === 13 || s.charAt(i) === bt) return true;
	}
	return false;
}
function cfCustomValueHasSpaceOrComma(val) {
	const s = String(val || '');
	for (let i = 0; i < s.length; i++) {
		const code = s.charCodeAt(i);
		if (code === 44 || code <= 32 || code === 12288) return true;
	}
	return false;
}
function cfClientSuffixValid(val) {
	if (!val || val.length > 253) return false;
	const parts = val.split('.');
	if (!parts.length) return false;
	for (let i = 0; i < parts.length; i++) {
		const part = parts[i];
		if (!part || part.length > 63) return false;
		if (!/^[a-z0-9](?:[a-z0-9-]*[a-z0-9])?$/.test(part)) return false;
	}
	return true;
}
function cfParseCustomDraft(iconInput, nameInput, rulesInput, editingId) {
	const icon = String(iconInput == null ? '' : iconInput).trim();
	if (icon && (Array.from(icon).length > 4 || cfCustomHasBadChar(icon))) {
		throw new Error('图标最多 4 个字符，且不能包含逗号、反引号或换行');
	}
	const name = String(nameInput == null ? '' : nameInput).trim();
	if (!name) throw new Error('请输入策略组名称');
	if (name.length > 40 || cfCustomHasBadChar(name)) throw new Error('策略组名称过长，或包含不支持的字符（逗号、反引号、换行）');
	const fullName = (icon ? icon + ' ' : '') + name;
	const reserved = {};
	CF_TAIL_GROUPS.concat(CF_SELECTORS).forEach(function (n) { reserved[n] = true; });
	(cfState.baseGroups || []).forEach(function (g) { reserved[g.name] = true; });
	(cfState.customGroups || []).forEach(function (cg) {
		if (!editingId || cg.id !== editingId) reserved[cfCustomFullName(cg)] = true;
	});
	if (reserved[fullName]) throw new Error('策略组名称已存在：' + fullName);
	if (CF_FORBIDDEN_CUSTOM_TOKENS.some(function (t) { return fullName.indexOf(t) >= 0; })) {
		throw new Error('策略组名称包含已移除或保留的分组关键字');
	}
	const lines = String(rulesInput == null ? '' : rulesInput).split(String.fromCharCode(10));
	const rules = [];
	const seen = {};
	for (let i = 0; i < lines.length; i++) {
		const line = lines[i].trim();
		if (!line) continue;
		const comma = line.indexOf(',');
		if (comma < 0) throw new Error('第 ' + (i + 1) + ' 行格式错误：请使用 DOMAIN-SUFFIX,example.com 或 DOMAIN-KEYWORD,keyword');
		const type = line.slice(0, comma).trim().toUpperCase();
		let val = line.slice(comma + 1).trim();
		if (type !== 'DOMAIN-KEYWORD' && type !== 'DOMAIN-SUFFIX') {
			throw new Error('第 ' + (i + 1) + ' 行仅支持 DOMAIN-KEYWORD 或 DOMAIN-SUFFIX');
		}
		if (!val || cfCustomValueHasSpaceOrComma(val)) {
			throw new Error('第 ' + (i + 1) + ' 行规则值无效：不能为空，也不能包含空格或逗号');
		}
		if (type === 'DOMAIN-SUFFIX') {
			while (val.charAt(0) === '.') val = val.slice(1);
			val = val.toLowerCase();
			if (!cfClientSuffixValid(val)) throw new Error('第 ' + (i + 1) + ' 行域名后缀格式无效：' + val);
		} else {
			val = val.toLowerCase();
			if (val.length > 120) throw new Error('第 ' + (i + 1) + ' 行关键词过长');
		}
		const norm = type + ',' + val;
		if (seen[norm]) continue;
		seen[norm] = true;
		rules.push(norm);
	}
	if (!rules.length) throw new Error('至少填写一条有效的 DOMAIN-KEYWORD 或 DOMAIN-SUFFIX 规则');
	if (rules.length > 300) throw new Error('单个自定义策略组最多 300 条规则');
	return { icon: icon, name: name, rules: rules };
}
function cfCanonicalGroupOrder(rawOrder) {
	const known = new Set(cfState.groups.map(function (g) { return g.name; }));
	const tailSet = new Set(CF_TAIL_GROUPS);
	const middle = [];
	if (Array.isArray(rawOrder)) {
		rawOrder.forEach(function (x) {
			const n = String(x || '');
			if (known.has(n) && !tailSet.has(n) && middle.indexOf(n) < 0) middle.push(n);
		});
	}
	cfState.groups.forEach(function (g) {
		if (!tailSet.has(g.name) && middle.indexOf(g.name) < 0) middle.push(g.name);
	});
	const tail = CF_TAIL_GROUPS.filter(function (n) { return known.has(n); });
	return middle.concat(tail);
}
function cfGroupRules(group) {
	return cfState.rules.filter(function (r) { return r.group === group; });
}
function cfActiveRules() {
	const out = [];
	cfState.groupOrder.forEach(function (name) {
		const g = cfState.groups.find(function (x) { return x.name === name; });
		if (!g) return;
		const locked = cfIsLockedGroup(g);
		if (!locked && !cfState.catEnabled[name]) return;
		cfGroupRules(name).forEach(function (r) {
			if (r.locked || r.custom || locked || cfState.selected.has(r.key)) out.push(r);
		});
	});
	return out;
}
function cfActiveGroupNames() {
	const seen = {};
	const out = [];
	cfActiveRules().forEach(function (r) {
		if (!seen[r.group]) { seen[r.group] = true; out.push(r.group); }
	});
	return out;
}
function cfBadgeForGroup(group) {
	const info = cfGroupByName(group);
	if (info && info.custom) return '自定义';
	if (group.indexOf('全球直连') >= 0) return 'DIRECT';
	if (group.indexOf('全球拦截') >= 0 || group.indexOf('广告拦截') >= 0 || group.indexOf('应用净化') >= 0) return 'REJECT';
	if (group.indexOf('漏网之鱼') >= 0) return '漏网之鱼';
	return '代理';
}
function cfPhaseForGroup(group) {
	const info = cfGroupByName(group);
	if (info && info.custom) return 'proxy';
	if (group.indexOf('全球直连') >= 0) return 'direct';
	if (group.indexOf('全球拦截') >= 0 || group.indexOf('广告拦截') >= 0 || group.indexOf('应用净化') >= 0) return 'reject';
	if (group.indexOf('漏网之鱼') >= 0) return 'match';
	return 'proxy';
}
function cfRuleLine(r) {
	return 'ruleset=' + r.group + ',' + r.value;
}
async function cfLoad() {
	const errBox = document.getElementById('cfLoadError');
	try {
		const resp = await fetch('/__custom-config', { cache: 'no-store' });
		const data = await resp.json().catch(function () { return { ok: false, error: '返回内容不是有效 JSON' }; });
		if (!resp.ok || !data.ok) throw new Error(data.error || ('HTTP ' + resp.status));
		const catalog = data.catalog || { groups: [], rules: [] };
		cfState.catalog = catalog;
		cfState.baseGroups = (catalog.groups || []).map(function (g) {
			const name = typeof g === 'string' ? g : g.name;
			return { name: name, locked: cfIsTailName(name) || !!(g && g.locked) };
		});
		cfState.baseRules = catalog.rules || [];
		const saved = data.saved || null;
		cfState.customGroups = cfNormalizeClientCustomGroups(saved && saved.customGroups);
		cfRebuildCatalog();
		cfState.saved = saved;
		cfState.enabled = !!(saved && saved.enabled === true);
		cfState.defaultConfig = data.defaultConfig || '';
		cfState.activeConfig = data.activeConfig || '';
		cfState.groupOrder = cfCanonicalGroupOrder(saved && Array.isArray(saved.groupOrder) ? saved.groupOrder : null);
		cfState.expanded = new Set();
		const catEnabled = {};
		cfState.groups.forEach(function (g) { catEnabled[g.name] = true; });
		if (saved && Array.isArray(saved.disabledGroups)) {
			saved.disabledGroups.forEach(function (n) {
				if (Object.prototype.hasOwnProperty.call(catEnabled, n) && !cfIsTailName(n)) catEnabled[n] = false;
			});
		}
		cfState.groups.forEach(function (g) { if (cfIsLockedGroup(g)) catEnabled[g.name] = true; });
		cfState.catEnabled = catEnabled;
		const selected = new Set();
		if (saved && Array.isArray(saved.selectedRules)) {
			saved.selectedRules.forEach(function (k) { selected.add(String(k)); });
		} else {
			cfState.rules.forEach(function (r) { selected.add(r.key); });
		}
		cfState.rules.forEach(function (r) { if (r.locked || r.custom || cfIsTailName(r.group)) selected.add(r.key); });
		cfState.selected = selected;
		cfState.loaded = true;
		cfState.baselineKey = cfPayloadSelectionsKey(cfSelectionsFromState());
		if (errBox) { errBox.style.display = 'none'; errBox.textContent = ''; }
		cfRender();
		cfRenderStatus();
	} catch (e) {
		cfState.loaded = false;
		if (errBox) {
			errBox.style.display = 'block';
			errBox.style.background = '#fef3e2';
			errBox.style.borderLeftColor = '#b45309';
			errBox.style.color = '#7c4a09';
			errBox.textContent = '加载自定义规则集失败：' + (e && e.message ? e.message : e);
		}
		const title = document.getElementById('cfStatusTitle');
		if (title) title.textContent = '自定义规则集加载失败';
		const path = document.getElementById('cfStatusPath');
		if (path) path.textContent = '请刷新页面重试';
	}
}
function cfRender() {
	if (!cfState.loaded) return;
	cfRenderCards();
	cfRenderSummary();
	cfRenderFcRules();
	cfRenderFcGroups();
	cfRenderCode();
}
function cfToggleExpand(name) {
	if (cfState.expanded.has(name)) cfState.expanded.delete(name); else cfState.expanded.add(name);
	cfRenderCards();
}
function cfRenderCards() {
	const enabledList = document.getElementById('cfGroupList');
	const disabledList = document.getElementById('cfDisabledList');
	if (!enabledList || !disabledList) return;
	enabledList.innerHTML = '';
	disabledList.innerHTML = '';
	const enabled = [];
	const disabled = [];
	cfState.groupOrder.forEach(function (name) {
		const g = cfState.groups.find(function (x) { return x.name === name; });
		if (!g) return;
		if (cfIsLockedGroup(g) || cfState.catEnabled[name]) enabled.push(g); else disabled.push(g);
	});
	enabled.forEach(function (g) { enabledList.appendChild(cfBuildRow(g, false)); });
	disabled.forEach(function (g) { disabledList.appendChild(cfBuildRow(g, true)); });
	if (!disabled.length) {
		const empty = document.createElement('div');
		empty.className = 'cf-empty-disabled';
		empty.textContent = '暂无未开启的规则集';
		disabledList.appendChild(empty);
	}
	cfBindDrag(enabledList);
}
function cfBuildRow(group, isDisabled) {
	const locked = cfIsLockedGroup(group);
	const isCustom = !!group.custom;
	const items = cfGroupRules(group.name);
	const checkedCount = items.filter(function (r) { return r.locked || r.custom || cfState.selected.has(r.key); }).length;
	const on = locked ? true : !!cfState.catEnabled[group.name];
	const expanded = cfState.expanded.has(group.name);
	const row = document.createElement('div');
	row.className = 'cf-row' + (locked ? ' locked' : '') + (isCustom ? ' custom' : '') + (isDisabled ? ' disabled' : '') + (expanded ? ' expanded' : '');
	row.dataset.group = group.name;
	row.dataset.locked = locked ? '1' : '0';
	row.dataset.custom = isCustom ? '1' : '0';
	const head = document.createElement('div');
	head.className = 'cf-row-head';
	const drag = document.createElement('span');
	drag.className = 'cf-drag';
	drag.textContent = '⋮⋮';
	drag.title = locked ? '末尾四项为强制分类，位置固定' : '按住拖动调整顺序';
	head.appendChild(drag);
	const exp = document.createElement('button');
	exp.type = 'button';
	exp.className = 'cf-expand';
	exp.textContent = '▸';
	exp.title = expanded ? '收起规则列表' : '展开规则列表';
	exp.setAttribute('aria-expanded', expanded ? 'true' : 'false');
	exp.addEventListener('click', function (e) {
		e.stopPropagation();
		cfToggleExpand(group.name);
	});
	head.appendChild(exp);
	const nameSpan = document.createElement('span');
	nameSpan.className = 'cf-row-name';
	nameSpan.textContent = group.name;
	head.appendChild(nameSpan);
	if (locked) {
		const badge = document.createElement('span');
		badge.className = 'cf-badge lock';
		badge.textContent = '强制';
		head.appendChild(badge);
	} else if (isCustom) {
		const badge = document.createElement('span');
		badge.className = 'cf-badge custom';
		badge.textContent = '自定义';
		head.appendChild(badge);
	}
	const meta = document.createElement('span');
	meta.className = 'cf-row-meta';
	meta.textContent = isCustom
		? (on ? (items.length + ' 条') : ('已关闭 · ' + items.length + ' 条'))
		: (on ? (checkedCount + '/' + items.length + ' 条') : ('已关闭 · ' + checkedCount + '/' + items.length));
	head.appendChild(meta);
	const spacer = document.createElement('span');
	spacer.className = 'cf-row-spacer';
	head.appendChild(spacer);
	if (isCustom) {
		const editBtn = document.createElement('button');
		editBtn.type = 'button';
		editBtn.className = 'cf-row-action';
		editBtn.textContent = '编辑';
		editBtn.title = '编辑自定义策略组';
		editBtn.addEventListener('click', function (e) {
			e.stopPropagation();
			cfOpenCustomDialog(group.customId);
		});
		head.appendChild(editBtn);
		const delBtn = document.createElement('button');
		delBtn.type = 'button';
		delBtn.className = 'cf-row-action danger';
		delBtn.textContent = '删除';
		delBtn.title = '删除自定义策略组';
		delBtn.addEventListener('click', function (e) {
			e.stopPropagation();
			cfDeleteCustomGroup(group.customId);
		});
		head.appendChild(delBtn);
	}
	const sw = document.createElement('label');
	sw.className = 'cf-switch';
	sw.title = locked ? '强制分类，固定启用且不可移动' : (on ? '关闭后移到“未开启”' : '开启规则集');
	const cb = document.createElement('input');
	cb.type = 'checkbox';
	cb.checked = on;
	cb.disabled = locked;
	cb.setAttribute('aria-label', group.name + ' 规则集开关');
	cb.addEventListener('click', function (e) { e.stopPropagation(); });
	cb.addEventListener('change', function () {
		if (locked) return;
		cfState.catEnabled[group.name] = cb.checked;
		cfRender();
	});
	const track = document.createElement('span');
	track.className = 'cf-track';
	sw.appendChild(cb);
	sw.appendChild(track);
	head.appendChild(sw);
	head.addEventListener('click', function (e) {
		if (cfSuppressClick) { cfSuppressClick = false; return; }
		if (e.target && e.target.closest && e.target.closest('label,input,button')) return;
		cfToggleExpand(group.name);
	});
	row.appendChild(head);
	if (isCustom) {
		const customDetail = document.createElement('div');
		customDetail.className = 'cf-row-detail cf-custom-detail';
		const lines = Array.isArray(group.customRules) && group.customRules.length ? group.customRules : items.map(function (x) { return x.name; });
		if (!lines.length) {
			const empty = document.createElement('div');
			empty.className = 'cf-custom-empty';
			empty.textContent = '暂无规则，请点击“编辑”添加 DOMAIN-KEYWORD 或 DOMAIN-SUFFIX 规则';
			customDetail.appendChild(empty);
		}
		lines.forEach(function (line, idx) {
			const item = document.createElement('div');
			item.className = 'cf-custom-rule';
			const num = document.createElement('span');
			num.className = 'cf-custom-rule-index';
			num.textContent = String(idx + 1);
			const text = document.createElement('span');
			text.textContent = line;
			item.appendChild(num);
			item.appendChild(text);
			customDetail.appendChild(item);
		});
		row.appendChild(customDetail);
		return row;
	}
	const detail = document.createElement('div');
	detail.className = 'cf-row-detail';
	items.forEach(function (item) {
		const label = document.createElement('label');
		label.className = 'cf-item' + (item.locked ? ' locked' : '');
		const c = document.createElement('input');
		c.type = 'checkbox';
		c.checked = item.locked || cfState.selected.has(item.key);
		c.disabled = !!item.locked;
		c.setAttribute('aria-label', item.name);
		c.addEventListener('change', function () {
			if (item.locked) return;
			if (c.checked) cfState.selected.add(item.key); else cfState.selected.delete(item.key);
			cfRender();
		});
		const text = document.createElement('span');
		text.className = 'cf-item-text';
		const ruleName = document.createElement('span');
		ruleName.className = 'cf-rule-name';
		ruleName.textContent = item.name;
		if (item.locked) {
			const tag = document.createElement('span');
			tag.className = 'cf-tag lock';
			tag.textContent = '固定';
			ruleName.appendChild(tag);
		} else if (item.keep) {
			const tag = document.createElement('span');
			tag.className = 'cf-tag keep';
			tag.textContent = '建议保留';
			ruleName.appendChild(tag);
		}
		const sub = document.createElement('span');
		sub.className = 'cf-rule-sub';
		sub.textContent = item.path;
		text.appendChild(ruleName);
		text.appendChild(sub);
		label.appendChild(c);
		label.appendChild(text);
		detail.appendChild(label);
	});
	row.appendChild(detail);
	return row;
}
function cfTouchIsCoarse() {
	try { return !!(window.matchMedia && window.matchMedia('(pointer: coarse)').matches); } catch (_) { return false; }
}
function cfCancelTouchPending() {
	if (cfTouchPending) {
		if (cfTouchPending.timer) clearTimeout(cfTouchPending.timer);
		cfTouchPending = null;
	}
}
function cfTouchBegin(row, listEl, touch, immediate) {
	if (!row || !listEl || row.dataset.locked === '1' || cfTouchDrag) return;
	cfCancelTouchPending();
	const state = { row: row, listEl: listEl, startX: touch.clientX, startY: touch.clientY, lastX: touch.clientX, lastY: touch.clientY, timer: null, active: false };
	row.draggable = false;
	if (immediate) {
		cfTouchActivate(state);
		return;
	}
	state.timer = setTimeout(function () {
		if (cfTouchPending !== state) return;
		cfTouchPending = null;
		state.timer = null;
		cfTouchActivate(state);
	}, 260);
	cfTouchPending = state;
}
function cfTouchActivate(state) {
	if (!state || cfTouchDrag) return;
	cfTouchDrag = state;
	state.active = true;
	state.row.classList.add('dragging');
	document.body.classList.add('cf-touch-dragging');
	try { if (navigator.vibrate) navigator.vibrate(8); } catch (_) {}
	cfTouchAutoScroll();
}
function cfTouchAutoScroll() {
	if (!cfTouchDrag) { cfTouchScrollRaf = 0; return; }
	const st = cfTouchDrag;
	const y = st.lastY;
	const margin = 84;
	let delta = 0;
	if (y < margin) delta = -Math.min(14, Math.max(3, Math.ceil((margin - y) / 4)));
	else if (y > window.innerHeight - margin) delta = Math.min(14, Math.max(3, Math.ceil((y - (window.innerHeight - margin)) / 4)));
	if (delta) {
		window.scrollBy(0, delta);
		cfTouchPosition(st, st.lastX, st.lastY);
	}
	cfTouchScrollRaf = requestAnimationFrame(cfTouchAutoScroll);
}
function cfTouchMoveHandler(ev) {
	const st = cfTouchDrag;
	if (st && st.active) {
		if (ev.cancelable) ev.preventDefault();
		const t = (ev.touches && ev.touches[0]) || (ev.changedTouches && ev.changedTouches[0]);
		if (!t) return;
		st.lastX = t.clientX;
		st.lastY = t.clientY;
		cfTouchPosition(st, t.clientX, t.clientY);
		return;
	}
	const p = cfTouchPending;
	if (!p) return;
	const t = (ev.touches && ev.touches[0]) || (ev.changedTouches && ev.changedTouches[0]);
	if (!t) return;
	const dx = t.clientX - p.startX;
	const dy = t.clientY - p.startY;
	if (Math.sqrt(dx * dx + dy * dy) > 8) cfCancelTouchPending();
}
function cfTouchEndHandler(ev) {
	if (cfTouchPending) { cfCancelTouchPending(); return; }
	const st = cfTouchDrag;
	if (!st) return;
	if (ev && ev.cancelable) { try { ev.preventDefault(); } catch (_) {} }
	cfTouchDrag = null;
	if (cfTouchScrollRaf) { cancelAnimationFrame(cfTouchScrollRaf); cfTouchScrollRaf = 0; }
	st.row.classList.remove('dragging');
	document.body.classList.remove('cf-touch-dragging');
	Array.from(st.listEl.querySelectorAll('.cf-row')).forEach(function (r) { r.classList.remove('drag-before', 'drag-after'); });
	cfCommitOrderFromDom(st.listEl);
	cfSuppressClick = true;
	setTimeout(function () { cfSuppressClick = false; }, 420);
	cfRender();
}
function cfTouchPosition(st, x, y) {
	const listEl = st.listEl;
	const dragging = st.row;
	if (!dragging || !dragging.parentNode) return;
	const el = document.elementFromPoint(x, y);
	let under = null;
	if (el && el.closest) under = el.closest('.cf-row');
	if (under === dragging) return;
	let target = null;
	if (under && under.parentNode === listEl) target = under;
	if (!target) {
		const rows = Array.from(listEl.querySelectorAll('.cf-row')).filter(function (r) { return r !== dragging; });
		for (let i = 0; i < rows.length; i++) {
			const rect = rows[i].getBoundingClientRect();
			if (y < rect.bottom) { target = rows[i]; break; }
		}
	}
	if (!target) {
		const firstLocked = listEl.querySelector('.cf-row[data-locked="1"]');
		if (firstLocked) {
			if (dragging.nextElementSibling !== firstLocked) listEl.insertBefore(dragging, firstLocked);
		} else if (listEl.lastElementChild !== dragging) {
			listEl.appendChild(dragging);
		}
		return;
	}
	const rect = target.getBoundingClientRect();
	const after = y > rect.top + rect.height / 2;
	if (target.dataset.locked === '1') {
		const firstLocked = listEl.querySelector('.cf-row[data-locked="1"]');
		if (after) {
			if (firstLocked && dragging.nextElementSibling !== firstLocked) listEl.insertBefore(dragging, firstLocked);
		} else if (dragging.nextElementSibling !== target) {
			listEl.insertBefore(dragging, target);
		}
		return;
	}
	const ref = after ? target.nextElementSibling : target;
	if (ref === dragging) return;
	listEl.insertBefore(dragging, ref);
}
function cfBindTouchOnce() {
	if (cfTouchBound) return;
	cfTouchBound = true;
	document.addEventListener('touchmove', cfTouchMoveHandler, { passive: false });
	document.addEventListener('touchend', cfTouchEndHandler, { passive: false });
	document.addEventListener('touchcancel', cfTouchEndHandler, { passive: false });
	window.addEventListener('blur', function () { if (cfTouchDrag || cfTouchPending) cfTouchEndHandler(null); });
}
function cfBindDrag(listEl) {
	cfBindTouchOnce();
	const rows = Array.from(listEl.querySelectorAll('.cf-row'));
	const coarse = cfTouchIsCoarse();
	rows.forEach(function (row) {
		if (row.dataset.locked === '1') { row.draggable = false; return; }
		row.draggable = !coarse;
		const head = row.querySelector('.cf-row-head');
		const dragHandle = row.querySelector('.cf-drag');
		if (head) {
			head.addEventListener('contextmenu', function (e) { e.preventDefault(); });
			head.addEventListener('touchstart', function (ev) {
				if (!ev.touches || ev.touches.length !== 1) return;
				const tgt = ev.target;
				if (tgt && tgt.closest && tgt.closest('label,input,button,.cf-drag')) return;
				cfTouchBegin(row, listEl, ev.touches[0], false);
			}, { passive: true });
		}
		if (dragHandle) {
			dragHandle.addEventListener('contextmenu', function (e) { e.preventDefault(); });
			dragHandle.addEventListener('touchstart', function (ev) {
				if (!ev.touches || ev.touches.length !== 1) return;
				ev.preventDefault();
				ev.stopPropagation();
				cfTouchBegin(row, listEl, ev.touches[0], true);
			}, { passive: false });
		}
		row.addEventListener('dragstart', function (ev) {
			cfState.dragGroup = row.dataset.group;
			row.classList.add('dragging');
			if (ev.dataTransfer) {
				ev.dataTransfer.effectAllowed = 'move';
				try { ev.dataTransfer.setData('text/plain', row.dataset.group); } catch (_) {}
			}
		});
		row.addEventListener('dragend', function () {
			row.classList.remove('dragging');
			Array.from(listEl.querySelectorAll('.cf-row')).forEach(function (r) { r.classList.remove('drag-before', 'drag-after'); });
			cfState.dragGroup = null;
			cfCommitOrderFromDom(listEl);
			cfRender();
		});
		row.addEventListener('dragover', function (ev) {
			if (!cfState.dragGroup) return;
			ev.preventDefault();
			if (ev.dataTransfer) ev.dataTransfer.dropEffect = 'move';
			const dragging = listEl.querySelector('.cf-row.dragging');
			if (!dragging || dragging === row) return;
			const rect = row.getBoundingClientRect();
			const after = ev.clientY > rect.top + rect.height / 2;
			const ref = after ? row.nextElementSibling : row;
			if (ref !== dragging) listEl.insertBefore(dragging, ref);
		});
	});
}
function cfCommitOrderFromDom(listEl) {
	const enabledNames = Array.from(listEl.querySelectorAll('.cf-row'))
		.map(function (r) { return r.dataset.group; })
		.filter(function (n) { return n && !cfIsTailName(n) && cfState.catEnabled[n]; });
	const pool = enabledNames.slice();
	const next = [];
	cfState.groupOrder.forEach(function (n) {
		if (cfIsTailName(n)) return;
		if (!cfState.catEnabled[n]) { next.push(n); return; }
		const picked = pool.shift();
		if (picked) next.push(picked);
	});
	while (pool.length) next.push(pool.shift());
	const lockedNames = CF_TAIL_GROUPS.filter(function (n) { return cfState.groups.some(function (g) { return g.name === n; }); });
	cfState.groupOrder = next.concat(lockedNames);
}
function cfRenderSummary() {
	const active = cfActiveRules();
	const enabledCats = cfState.groups.filter(function (g) { return cfIsLockedGroup(g) || cfState.catEnabled[g.name]; }).length;
	const hitGroups = cfActiveGroupNames().length;
	const countEl = document.getElementById('cfCount');
	if (countEl) countEl.innerHTML = '纳入 <b>' + active.length + '</b> / ' + cfState.rules.length + ' 条 · 开启 <b>' + enabledCats + '</b> / ' + cfState.groups.length + ' 个大类';
	const fcRules = document.getElementById('cfFcRules');
	if (fcRules) fcRules.textContent = active.length;
	const fcCats = document.getElementById('cfFcCats');
	if (fcCats) fcCats.textContent = enabledCats + '/' + cfState.groups.length;
	const fcGroups = document.getElementById('cfFcGroups');
	if (fcGroups) fcGroups.textContent = hitGroups;
}
function cfRenderFcRules() {
	const pane = document.getElementById('cfFcRulesPane');
	if (!pane) return;
	const active = cfActiveRules();
	if (!active.length) {
		pane.innerHTML = '<div class="cf-fc-empty"><b>没有生效规则</b>请打开大类开关或勾选至少一条规则集。</div>';
		return;
	}
	let html = '<div class="cf-fc-section"><span>规则列表</span><b>' + active.length + ' 条</b></div>';
	active.forEach(function (r) {
		const phase = cfPhaseForGroup(r.group);
		const icon = r.custom ? 'C' : (phase === 'direct' ? 'D' : (phase === 'reject' ? 'R' : (phase === 'match' ? 'F' : 'P')));
		const metaType = r.custom ? 'CUSTOM' : (r.inline ? (/GEOIP/i.test(r.value) ? 'GEOIP' : 'MATCH') : 'RULE-SET');
		html += '<div class="cf-fc-rule">' +
			'<span class="cf-fc-icon ' + phase + '">' + icon + '</span>' +
			'<span class="cf-fc-main"><span class="cf-fc-name">' + cfEsc(r.name) + '</span><span class="cf-fc-path">' + cfEsc(metaType + ' · ' + r.path) + '</span></span>' +
			'<span class="cf-fc-target">' + cfEsc(r.group) + '</span></div>';
	});
	const excluded = cfState.rules.length - active.length;
	if (excluded > 0) html += '<div class="cf-fc-excluded">已排除 ' + excluded + ' 条规则集（对应大类关闭或 list 未勾选，不会写入配置）</div>';
	pane.innerHTML = html;
}
function cfRenderFcGroups() {
	const pane = document.getElementById('cfFcGroupsPane');
	if (!pane) return;
	const active = cfActiveRules();
	const names = cfActiveGroupNames();
	if (!names.length) {
		pane.innerHTML = '<div class="cf-fc-empty"><b>没有命中的规则分组</b>请打开大类开关或勾选至少一条规则集。</div>';
		return;
	}
	let html = '<div class="cf-fc-section"><span>命中的规则分组</span><b>' + names.length + ' 组</b></div>';
	names.forEach(function (name) {
		const count = active.filter(function (r) { return r.group === name; }).length;
		html += '<div class="cf-fc-group-card"><div class="cf-fc-group-head"><div class="cf-fc-group-name"><span>' + cfEsc(name) + '</span></div><span class="cf-fc-group-count">' + count + ' 条规则</span></div><div class="cf-fc-group-pills"><span class="cf-fc-pill selected">' + cfEsc(cfBadgeForGroup(name)) + '</span></div></div>';
	});
	pane.innerHTML = html;
}
function cfRenderCode() {
	const lines = cfActiveRules().map(cfRuleLine);
	const code = document.getElementById('cfCode');
	if (code) code.textContent = lines.join(String.fromCharCode(10));
	const meta = document.getElementById('cfCodeMeta');
	if (meta) meta.textContent = '共 ' + lines.length + ' 行规则';
}
function cfRenderStatus() {
	const dot = document.getElementById('cfStatusDot');
	const title = document.getElementById('cfStatusTitle');
	const path = document.getElementById('cfStatusPath');
	const pill = document.getElementById('cfStatusPill');
	if (!dot || !title || !path || !pill) return;
	if (cfState.enabled) {
		dot.classList.remove('off');
		title.textContent = '当前生效：自定义 Full（已启用）';
		path.textContent = (cfState.saved && cfState.saved.activePath) || cfState.activeConfig || '--';
		pill.textContent = '自定义配置启用中';
		pill.classList.remove('disabled');
	} else {
		dot.classList.add('off');
		title.textContent = '当前生效：默认配置';
		path.textContent = cfState.defaultConfig || '--';
		pill.textContent = '未启用自定义';
		pill.classList.add('disabled');
	}
}
function cfSetAllCats(value) {
	if (!cfState.loaded) return;
	cfState.groups.forEach(function (g) {
		if (cfIsLockedGroup(g)) cfState.catEnabled[g.name] = true;
		else cfState.catEnabled[g.name] = value;
	});
	cfRender();
	showToast(value ? '已开启全部可选规则集' : '已关闭可选规则集，末尾四项强制保留');
}
function cfResetDefault() {
	if (!cfState.loaded) return;
	cfState.groups.forEach(function (g) { cfState.catEnabled[g.name] = true; });
	cfState.selected = new Set(cfState.rules.map(function (r) { return r.key; }));
	cfState.groupOrder = cfDefaultGroupOrder();
	cfState.expanded = new Set();
	cfRender();
	showToast('已恢复 Full 默认顺序和勾选（自定义策略组保留），点击“保存并启用”后生效');
}
function cfToggleCode() {
	const wrap = document.getElementById('cfCodeWrap');
	if (!wrap) return;
	wrap.classList.toggle('open');
	if (wrap.classList.contains('open')) wrap.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}
function cfSetFcTab(tab) {
	document.querySelectorAll('.cf-fc-tabs button').forEach(function (b) { b.classList.toggle('active', b.getAttribute('data-fc') === tab); });
	const rulesPane = document.getElementById('cfFcRulesPane');
	const groupsPane = document.getElementById('cfFcGroupsPane');
	if (rulesPane) rulesPane.style.display = tab === 'rules' ? '' : 'none';
	if (groupsPane) groupsPane.style.display = tab === 'groups' ? '' : 'none';
}
function cfSetCustomDialogError(message) {
	const box = document.getElementById('cfCustomError');
	if (!box) return;
	if (message) {
		box.textContent = message;
		box.classList.add('show');
	} else {
		box.textContent = '';
		box.classList.remove('show');
	}
}
const CF_CUSTOM_ICON_CHOICES = ['📺','🎬','🎵','🎮','📰','📚','🛒','☁️','🤖','💼','🏠','✈️','🌍','🚀','⚡','🔒','🎯','🛑','🍃','🐟','🐙','📱','💻','🎓','🏦','🛍️','🎨','🎧','📡','🔥','⭐','🛡️','🧭','🌐','📦','💬','🔔','🪄','🧩','🏆'];
function cfBuildIconPicker() {
	const picker = document.getElementById('cfCustomIconPicker');
	if (!picker || picker.dataset.built === '1') return;
	const grid = document.createElement('div');
	grid.className = 'cf-icon-grid';
	CF_CUSTOM_ICON_CHOICES.forEach(function (icon) {
		const b = document.createElement('button');
		b.type = 'button';
		b.className = 'cf-icon-choice';
		b.setAttribute('role', 'option');
		b.setAttribute('aria-label', '图标 ' + icon);
		b.textContent = icon;
		b.addEventListener('click', function () { cfPickCustomIcon(icon); });
		grid.appendChild(b);
	});
	const clearBtn = document.createElement('button');
	clearBtn.type = 'button';
	clearBtn.className = 'cf-icon-clear';
	clearBtn.textContent = '不使用图标（清除）';
	clearBtn.addEventListener('click', function () { cfPickCustomIcon(''); });
	picker.appendChild(grid);
	picker.appendChild(clearBtn);
	picker.dataset.built = '1';
	cfSyncIconPickerSelection();
}
function cfSyncIconPickerSelection() {
	const picker = document.getElementById('cfCustomIconPicker');
	const input = document.getElementById('cfCustomIcon');
	if (!picker || !input) return;
	const value = String(input.value || '').trim();
	picker.querySelectorAll('.cf-icon-choice').forEach(function (b) {
		const active = b.textContent === value;
		b.classList.toggle('active', active);
		b.setAttribute('aria-selected', active ? 'true' : 'false');
	});
}
function cfCloseIconPicker() {
	const picker = document.getElementById('cfCustomIconPicker');
	const btn = document.getElementById('cfCustomIconPickBtn');
	if (picker) picker.classList.remove('open');
	if (btn) btn.setAttribute('aria-expanded', 'false');
}
function cfToggleIconPicker() {
	const picker = document.getElementById('cfCustomIconPicker');
	const btn = document.getElementById('cfCustomIconPickBtn');
	if (!picker) return;
	cfBuildIconPicker();
	const willOpen = !picker.classList.contains('open');
	if (willOpen) cfSyncIconPickerSelection();
	picker.classList.toggle('open', willOpen);
	if (btn) btn.setAttribute('aria-expanded', willOpen ? 'true' : 'false');
}
function cfPickCustomIcon(icon) {
	const input = document.getElementById('cfCustomIcon');
	if (input) input.value = icon || '';
	cfSyncIconPickerSelection();
	cfCloseIconPicker();
	if (input && input.focus) input.focus();
}
document.addEventListener('click', function (e) {
	const field = e.target && e.target.closest ? e.target.closest('.cf-icon-field') : null;
	if (!field) cfCloseIconPicker();
});
function cfOpenCustomDialog(customId) {
	if (!cfState.loaded) return;
	const cg = customId ? cfFindCustomGroup(customId) : null;
	cfState.editingCustomId = cg ? cg.id : null;
	const panel = document.getElementById('cfCustomPanel');
	const title = document.getElementById('cfCustomTitle');
	const iconInput = document.getElementById('cfCustomIcon');
	const nameInput = document.getElementById('cfCustomName');
	const rulesInput = document.getElementById('cfCustomRules');
	const saveBtn = document.getElementById('cfCustomSaveBtn');
	const status = document.getElementById('cfCustomStatus');
	if (title) title.textContent = cg ? '编辑自定义策略组' : '新建自定义策略组';
	if (iconInput) iconInput.value = cg ? (cg.icon || '') : '';
	if (nameInput) nameInput.value = cg ? (cg.name || '') : '';
	if (rulesInput) rulesInput.value = cg ? (cg.rules || []).join(String.fromCharCode(10)) : '';
	if (saveBtn) saveBtn.textContent = cg ? '保存修改' : '添加并插入列表';
	if (status) status.textContent = '';
	cfSetCustomDialogError('');
	cfBuildIconPicker();
	cfCloseIconPicker();
	if (panel) panel.style.display = 'block';
	setTimeout(function () {
		const focusEl = nameInput || iconInput;
		if (focusEl && focusEl.focus) focusEl.focus();
	}, 30);
}
function cfCloseCustomDialog() {
	const panel = document.getElementById('cfCustomPanel');
	if (panel) panel.style.display = 'none';
	cfState.editingCustomId = null;
	cfSetCustomDialogError('');
	cfCloseIconPicker();
}
function cfSaveCustomDialog(btn) {
	if (!cfState.loaded) return;
	const iconInput = document.getElementById('cfCustomIcon');
	const nameInput = document.getElementById('cfCustomName');
	const rulesInput = document.getElementById('cfCustomRules');
	let draft = null;
	try {
		draft = cfParseCustomDraft(
			iconInput ? iconInput.value : '',
			nameInput ? nameInput.value : '',
			rulesInput ? rulesInput.value : '',
			cfState.editingCustomId
		);
	} catch (e) {
		cfSetCustomDialogError(e && e.message ? e.message : String(e));
		return;
	}
	const editingId = cfState.editingCustomId;
	const existing = editingId ? cfFindCustomGroup(editingId) : null;
	if (btn) { btn.disabled = true; btn.textContent = '保存中...'; }
	try {
		if (existing) {
			const oldFull = cfCustomFullName(existing);
			existing.icon = draft.icon;
			existing.name = draft.name;
			existing.rules = draft.rules;
			const newFull = cfCustomFullName(existing);
			if (oldFull !== newFull) {
				cfState.groupOrder = cfState.groupOrder.map(function (n) { return n === oldFull ? newFull : n; });
				cfState.catEnabled[newFull] = cfState.catEnabled[oldFull] !== false;
				delete cfState.catEnabled[oldFull];
				if (cfState.expanded.has(oldFull)) {
					cfState.expanded.delete(oldFull);
					cfState.expanded.add(newFull);
				}
			}
			cfRebuildCatalog();
			cfState.catEnabled[newFull] = cfState.catEnabled[newFull] !== false;
			cfState.groupOrder = cfCanonicalGroupOrder(cfState.groupOrder);
			cfCloseCustomDialog();
			cfRender();
			showToast('已更新自定义策略组，点击“保存并启用”后生效');
		} else {
			const cg = { id: cfNewCustomId(), icon: draft.icon, name: draft.name, rules: draft.rules };
			cfState.customGroups.push(cg);
			cfRebuildCatalog();
			const full = cfCustomFullName(cg);
			cfState.catEnabled[full] = true;
			cfInsertGroupBeforeTail(full);
			cfState.expanded.add(full);
			cfCloseCustomDialog();
			cfRender();
			showToast('已添加自定义策略组，点击“保存并启用”后生效');
		}
	} finally {
		if (btn) { btn.disabled = false; btn.textContent = existing ? '保存修改' : '添加并插入列表'; }
	}
}
function cfDeleteCustomGroup(customId) {
	const cg = cfFindCustomGroup(customId);
	if (!cg) return;
	const full = cfCustomFullName(cg);
	if (!confirm('确定删除自定义策略组“' + full + '”吗？保存并启用后将从配置中移除。')) return;
	cfState.customGroups = cfState.customGroups.filter(function (x) { return x.id !== customId; });
	cfState.groupOrder = cfState.groupOrder.filter(function (n) { return n !== full; });
	delete cfState.catEnabled[full];
	cfState.expanded.delete(full);
	cfRebuildCatalog();
	cfState.groupOrder = cfCanonicalGroupOrder(cfState.groupOrder);
	if (cfState.editingCustomId === customId) cfCloseCustomDialog();
	cfRender();
	showToast('已删除自定义策略组，点击“保存并启用”后生效');
}
function cfSelectionsFromState() {
	const disabledGroups = [];
	cfState.groups.forEach(function (g) { if (!cfIsLockedGroup(g) && !cfState.catEnabled[g.name]) disabledGroups.push(g.name); });
	const selectedRules = [];
	cfState.rules.forEach(function (r) { if (r.locked || r.custom || cfState.selected.has(r.key)) selectedRules.push(r.key); });
	const groupOrder = cfState.groupOrder.slice();
	const customGroups = (cfState.customGroups || []).map(function (cg) {
		return { id: cg.id, icon: cg.icon || '', name: cg.name, rules: (cg.rules || []).slice() };
	});
	return { disabledGroups: disabledGroups, selectedRules: selectedRules, groupOrder: groupOrder, customGroups: customGroups };
}
function cfPayloadSelectionsKey(payload) {
	return JSON.stringify({
		disabledGroups: payload.disabledGroups,
		selectedRules: payload.selectedRules,
		groupOrder: payload.groupOrder,
		customGroups: payload.customGroups || []
	});
}
function cfIsDirty() {
	if (!cfState.loaded || !cfState.baselineKey) return false;
	return cfPayloadSelectionsKey(cfSelectionsFromState()) !== cfState.baselineKey;
}
async function cfSave(btn, opts) {
	opts = opts || {};
	if (!cfState.loaded) return false;
	const payload = cfSelectionsFromState();
	if (btn) { btn.disabled = true; btn.textContent = '保存中...'; }
	try {
		const resp = await fetch('/__custom-config', {
			method: 'POST',
			headers: { 'Content-Type': 'application/json' },
			body: JSON.stringify({ enabled: true, baseUpdated: (cfState.saved && cfState.saved.updatedAt) || '', disabledGroups: payload.disabledGroups, selectedRules: payload.selectedRules, groupOrder: payload.groupOrder, customGroups: payload.customGroups })
		});
		const data = await resp.json().catch(function () { return { ok: false, error: '返回内容不是有效 JSON' }; });
		if (!resp.ok || !data.ok) throw new Error(data.error || ('HTTP ' + resp.status));
		cfState.saved = data.saved || cfState.saved;
		cfState.enabled = !!(data.saved && data.saved.enabled);
		cfState.activeConfig = data.activeConfig || cfState.activeConfig;
		if (data.saved && Array.isArray(data.saved.customGroups)) {
			cfState.customGroups = cfNormalizeClientCustomGroups(data.saved.customGroups);
			cfRebuildCatalog();
		}
		if (data.saved && Array.isArray(data.saved.groupOrder)) cfState.groupOrder = cfCanonicalGroupOrder(data.saved.groupOrder);
		cfState.baselineKey = cfPayloadSelectionsKey(cfSelectionsFromState());
		cfRender();
		cfRenderStatus();
		if (!opts.silent) showToast(data.message || '已保存并启用');
		return true;
	} catch (e) {
		if (opts.silent) throw e;
		alert('保存失败：' + (e && e.message ? e.message : e));
		return false;
	} finally {
		if (btn) { btn.disabled = false; btn.textContent = '保存并启用'; }
	}
}
async function cfDisable(btn, opts) {
	opts = opts || {};
	if (!cfState.loaded) return false;
	const payload = cfSelectionsFromState();
	if (btn) { btn.disabled = true; btn.textContent = '停用中...'; }
	try {
		const resp = await fetch('/__custom-config', {
			method: 'POST',
			headers: { 'Content-Type': 'application/json' },
			body: JSON.stringify({ enabled: false, baseUpdated: (cfState.saved && cfState.saved.updatedAt) || '', disabledGroups: payload.disabledGroups, selectedRules: payload.selectedRules, groupOrder: payload.groupOrder, customGroups: payload.customGroups })
		});
		const data = await resp.json().catch(function () { return { ok: false, error: '返回内容不是有效 JSON' }; });
		if (!resp.ok || !data.ok) throw new Error(data.error || ('HTTP ' + resp.status));
		cfState.saved = data.saved || cfState.saved;
		cfState.enabled = false;
		cfState.activeConfig = data.activeConfig || cfState.defaultConfig;
		if (data.saved && Array.isArray(data.saved.customGroups)) {
			cfState.customGroups = cfNormalizeClientCustomGroups(data.saved.customGroups);
			cfRebuildCatalog();
		}
		cfState.baselineKey = cfPayloadSelectionsKey(cfSelectionsFromState());
		cfRenderStatus();
		if (!opts.silent) showToast(data.message || '已停用自定义配置，恢复默认配置');
		return true;
	} catch (e) {
		if (opts.silent) throw e;
		alert('停用失败：' + (e && e.message ? e.message : e));
		return false;
	} finally {
		if (btn) { btn.disabled = false; btn.textContent = '停用并恢复默认'; }
	}
}
async function loadSubName() {
	const input = document.getElementById('subNameInput');
	const status = document.getElementById('subNameStatus');
	if (!input || !status) return;
	try {
		const resp = await fetch('/__sub-name', { cache: 'no-store' });
		const data = await resp.json().catch(function () { return { ok: false, error: '返回内容不是有效 JSON' }; });
		if (!resp.ok || !data.ok) throw new Error(data.error || ('HTTP ' + resp.status));
		input.value = data.name || data.defaultName || '';
		subNameBaseline = String(input.value || '').trim();
		if (data.defaultName) input.placeholder = '默认：' + data.defaultName;
		status.textContent = data.isDefault ? ('当前默认：' + (data.name || data.defaultName || '')) : ('当前自定义：' + data.name);
	} catch (e) {
		subNameBaseline = null;
		status.textContent = '读取失败：' + (e && e.message ? e.message : e);
	}
}
async function submitSubName(name, btn, okText, opts) {
	opts = opts || {};
	const input = document.getElementById('subNameInput');
	const status = document.getElementById('subNameStatus');
	const btnSave = document.getElementById('subNameSaveBtn');
	const btnReset = document.getElementById('subNameResetBtn');
	if (btn) { btn.disabled = true; btn.textContent = '保存中...'; }
	if (btnSave) btnSave.disabled = true;
	if (btnReset) btnReset.disabled = true;
	try {
		const resp = await fetch('/__sub-name', {
			method: 'POST',
			headers: { 'Content-Type': 'application/json' },
			body: JSON.stringify({ name: name })
		});
		const data = await resp.json().catch(function () { return { ok: false, error: '返回内容不是有效 JSON' }; });
		if (!resp.ok || !data.ok) throw new Error(data.error || ('HTTP ' + resp.status));
		const savedName = data.name || data.defaultName || '';
		if (input) input.value = savedName;
		subNameBaseline = String(savedName || '').trim();
		if (status) status.textContent = data.isDefault ? ('当前默认：' + (data.name || data.defaultName || '')) : ('当前自定义：' + data.name);
		if (!opts.silent) showToast(data.message || okText || '已保存');
		return true;
	} catch (e) {
		if (opts.silent) throw e;
		alert('保存失败：' + (e && e.message ? e.message : e));
		return false;
	} finally {
		if (btn) { btn.disabled = false; btn.textContent = btn.id === 'subNameResetBtn' ? '恢复默认' : '保存'; }
		if (btnSave) btnSave.disabled = false;
		if (btnReset) btnReset.disabled = false;
	}
}
function saveSubName(btn) {
	const input = document.getElementById('subNameInput');
	return submitSubName(input ? input.value : '', btn, '已保存');
}
function resetSubName(btn) {
	return submitSubName('', btn, '已恢复默认');
}
document.addEventListener('DOMContentLoaded', function () { cfLoad(); loadSubName(); });

function togglePasswordPanel() {
						const panel = document.getElementById('passwordPanel');
						if (!panel) return;
						const show = panel.style.display === 'none' || !panel.style.display;
						panel.style.display = show ? 'block' : 'none';
						if (show) {
							const el = document.getElementById('pwCurrent');
							if (el) el.focus();
						}
					}
					async function changeAdminPassword(btn) {
						const curEl = document.getElementById('pwCurrent');
						const newEl = document.getElementById('pwNew');
						const confirmEl = document.getElementById('pwConfirm');
						const status = document.getElementById('pwStatus');
						const currentPassword = curEl ? curEl.value : '';
						const newPassword = newEl ? newEl.value : '';
						const confirmPassword = confirmEl ? confirmEl.value : '';
						if (!currentPassword) {
							if (status) { status.style.color = '#b42318'; status.textContent = '请输入当前密码'; }
							return;
						}
						if (newPassword.length < 6) {
							if (status) { status.style.color = '#b42318'; status.textContent = '新密码至少 6 位'; }
							return;
						}
						if (newPassword !== confirmPassword) {
							if (status) { status.style.color = '#b42318'; status.textContent = '两次输入的新密码不一致'; }
							return;
						}
						if (btn) { btn.disabled = true; btn.textContent = '保存中...'; }
						if (status) { status.style.color = '#666'; status.textContent = '正在保存...'; }
						try {
							const resp = await fetch('/__auth/password', {
								method: 'POST',
								headers: { 'Content-Type': 'application/json' },
								body: JSON.stringify({ currentPassword: currentPassword, newPassword: newPassword, confirmPassword: confirmPassword })
							});
							const data = await resp.json().catch(() => ({ ok: false, error: '返回内容不是有效 JSON' }));
							if (!resp.ok || !data.ok) throw new Error(data.error || ('HTTP ' + resp.status));
							if (status) { status.style.color = '#067647'; status.textContent = data.message || '密码已修改'; }
							if (curEl) curEl.value = '';
							if (newEl) newEl.value = '';
							if (confirmEl) confirmEl.value = '';
							setTimeout(function () {
								const panel = document.getElementById('passwordPanel');
								if (panel) panel.style.display = 'none';
							}, 1500);
						} catch (e) {
							if (status) { status.style.color = '#b42318'; status.textContent = '修改失败：' + (e && e.message ? e.message : e); }
						} finally {
							if (btn) { btn.disabled = false; btn.textContent = '保存新密码'; }
						}
					}
					function showToast(message) {
						const toast = document.getElementById('toast');
						if (!toast) return;
						toast.textContent = message;
						toast.classList.add('show');
						clearTimeout(showToast._timer);
						showToast._timer = setTimeout(function () { toast.classList.remove('show'); }, 1900);
					}
					function copyToClipboard(text, qrcode) {
						const done = function () { showToast('已复制到剪贴板'); };
						if (navigator.clipboard && navigator.clipboard.writeText) {
							navigator.clipboard.writeText(text).then(done).catch(function (err) {
								console.error('复制失败:', err);
								showToast('复制失败，请手动复制');
							});
						} else {
							try {
								const ta = document.createElement('textarea');
								ta.value = text;
								ta.style.position = 'fixed';
								ta.style.opacity = '0';
								document.body.appendChild(ta);
								ta.select();
								document.execCommand('copy');
								document.body.removeChild(ta);
								done();
							} catch (err) {
								console.error('复制失败:', err);
								showToast('复制失败，请手动复制');
							}
						}
						const qrcodeDiv = document.getElementById(qrcode);
						if (!qrcodeDiv) return;
						qrcodeDiv.innerHTML = '';
						try {
							if (typeof QRCode !== 'undefined') {
								new QRCode(qrcodeDiv, {
									text: text,
									width: 180,
									height: 180,
									colorDark: '#000000',
									colorLight: '#ffffff',
									correctLevel: QRCode.CorrectLevel.Q,
									scale: 1
								});
							}
						} catch (err) {
							console.error('生成二维码失败:', err);
						}
					}
					
if (document.querySelector('.editor')) {
						let timer;
						const textarea = document.getElementById('content');
						if (textarea) sourceSavedContent = textarea.value || '';

						function goBack() {
							const currentUrl = window.location.href;
							const parentUrl = currentUrl.substring(0, currentUrl.lastIndexOf('/'));
							window.location.href = parentUrl;
						}

						function replaceFullwidthColon() {
							const ta = document.getElementById('content');
							if (!ta) return;
							ta.value = ta.value.replace(/：/g, ':');
						}

						async function saveContent(button, opts) {
							opts = opts || {};
							if (button) button.disabled = true;
							const updateStatus = function (message, isError) {
								const statusElem = document.getElementById('saveStatus');
								if (statusElem) {
									statusElem.textContent = message;
									statusElem.style.color = isError ? '#b42318' : '#0f766e';
								}
							};
							try {
								const ta = document.getElementById('content');
								if (!ta) throw new Error('找不到文本编辑区域');
								const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent);
								if (!isIOS) replaceFullwidthColon();
								const newContent = ta.value || '';
								if (sourceSavedContent === null) sourceSavedContent = ta.defaultValue || '';
								if (newContent === sourceSavedContent) {
									updateStatus('内容未变化', false);
									if (!opts.silent) showToast('订阅源内容未变化');
									return false;
								}
								const response = await fetch(window.location.href, {
									method: 'POST',
									body: newContent,
									headers: { 'Content-Type': 'text/plain;charset=UTF-8' },
									cache: 'no-cache'
								});
								if (!response.ok) throw new Error('HTTP ' + response.status);
								sourceSavedContent = newContent;
								const now = new Date().toLocaleString();
								document.title = '编辑已保存 ' + now;
								updateStatus('已保存 ' + now, false);
								if (!opts.silent) showToast('订阅源已保存');
								return true;
							} catch (error) {
								updateStatus('保存失败: ' + (error && error.message ? error.message : error), true);
								if (opts.silent) throw error;
								showToast('订阅源保存失败');
								return false;
							} finally {
								if (button) { button.textContent = '保存配置'; button.disabled = false; }
							}
						}
						window.saveContent = saveContent;

						if (textarea) {
							textarea.addEventListener('blur', function () {
								saveContent(document.getElementById('editorSaveBtn'));
							});
							textarea.addEventListener('input', function () {
								clearTimeout(timer);
								timer = setTimeout(function () {
									saveContent(document.getElementById('editorSaveBtn'));
								}, 5000);
							});
						}
					}

					function adminErrText(e) {
						return e && e.message ? e.message : String(e || '未知错误');
					}

					async function saveAllSettings(btn) {
						if (saveAllRunning) return;
						if (sourceSavedContent === null) {
							const ta = document.getElementById('content');
							if (ta) sourceSavedContent = ta.value || '';
						}
						saveAllRunning = true;
						const status = document.getElementById('saveAllStatus');
						const label = btn ? btn.querySelector('span') : null;
						const originalLabel = label ? label.textContent : '';
						if (btn) btn.disabled = true;
						if (label) label.textContent = '保存中...';
						if (status) { status.style.color = '#6b7280'; status.textContent = '正在检查并保存已改动的设置...'; }
						const saved = [];
						const failed = [];
						try {
							if (adminSourceContentDirty()) {
								try {
									const ok = await window.saveContent(null, { silent: true });
									if (ok) saved.push('订阅源配置');
								} catch (e) {
									failed.push('订阅源配置：' + adminErrText(e));
								}
							}
							if (adminDefaultRegionsDirty()) {
								try {
									const ok = await saveRegions(document.getElementById('regionSaveBtn'), { silent: true });
									if (ok) saved.push('默认节点地区');
								} catch (e) {
									failed.push('默认节点地区：' + adminErrText(e));
								}
							}
							const dirtySources = adminDirtySourceRegions();
							for (let i = 0; i < dirtySources.length; i++) {
								const item = dirtySources[i];
								const itemLabel = '订阅源“' + item.key + '”独立地区/别名';
								try {
									const ok = await saveSourceRegions(item.key, null, { silent: true, card: item.card, codes: item.codes, allSelected: item.allSelected });
									if (ok) saved.push(itemLabel);
								} catch (e) {
									failed.push(itemLabel + '：' + adminErrText(e));
								}
							}
							if (cfIsDirty()) {
								try {
									const ok = await cfSave(document.getElementById('cfSaveBtn'), { silent: true });
									if (ok) saved.push('自定义 Full 规则');
								} catch (e) {
									failed.push('自定义 Full 规则：' + adminErrText(e));
								}
							}
							if (adminSubNameDirty()) {
								try {
									const nameInput = document.getElementById('subNameInput');
									const ok = await submitSubName(nameInput ? nameInput.value : '', document.getElementById('subNameSaveBtn'), '已保存', { silent: true });
									if (ok) saved.push('订阅显示名称');
								} catch (e) {
									failed.push('订阅显示名称：' + adminErrText(e));
								}
							}
							if (!saved.length && !failed.length) {
								if (status) { status.style.color = '#6b7280'; status.textContent = '没有检测到需要保存的改动'; }
								showToast('没有检测到需要保存的改动');
								return;
							}
							const summary = saved.length ? ('已保存：' + saved.join('、')) : '没有成功保存的项';
							if (status) {
								status.style.color = failed.length ? '#b42318' : '#067647';
								status.textContent = summary + (failed.length ? ('；失败：' + failed.join('；')) : '');
							}
							if (failed.length) showToast('部分设置保存失败，请查看按钮下方提示');
							else showToast(summary);
						} catch (e) {
							if (status) { status.style.color = '#b42318'; status.textContent = '保存失败：' + adminErrText(e); }
							showToast('保存失败，请查看按钮下方提示');
						} finally {
							saveAllRunning = false;
							if (label) label.textContent = originalLabel;
							if (btn) btn.disabled = false;
						}
					}

					function toggleNotice() {
						const noticeContent = document.getElementById('noticeContent');
						const noticeToggle = document.getElementById('noticeToggle');
						if (noticeContent.style.display === 'none' || noticeContent.style.display === '') {
							noticeContent.style.display = 'block';
							noticeToggle.textContent = '隐藏访客订阅∧';
						} else {
							noticeContent.style.display = 'none';
							noticeToggle.textContent = '查看访客订阅∨';
						}
					}
			
					// 初始化 noticeContent 的 display 属性
					document.addEventListener('DOMContentLoaded', () => {
						document.getElementById('noticeContent').style.display = 'none';
					});
										document.addEventListener('click', function (e) {
						const panel = document.getElementById('passwordPanel');
						if (panel && panel.style.display === 'block' && e.target === panel) togglePasswordPanel();
					});
					document.addEventListener('keydown', function (e) {
						const panel = document.getElementById('passwordPanel');
						if (e.key === 'Escape' && panel && panel.style.display === 'block') togglePasswordPanel();
					});
					</script>

</body>
</html>
		`;

		return new Response(html, {
			headers: { "Content-Type": "text/html;charset=utf-8" }
		});
	} catch (error) {
		console.error('处理请求时发生错误:', error);
		return new Response("服务器错误: " + error.message, {
			status: 500,
			headers: { "Content-Type": "text/plain;charset=utf-8" }
		});
	}
}
