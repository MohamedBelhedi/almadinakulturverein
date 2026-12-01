/**
 * Gebetsplan des Al-Madina Kulturvereins.
 *
 * Für jeden Monat, der hier eingetragen ist, zeigt die Webseite genau diese Zeiten an.
 * Für Monate ohne Eintrag werden die Zeiten automatisch über die Aladhan-API berechnet
 * (mit Einstellungen, die an diesen Plan angepasst sind – siehe config.js).
 *
 * So trägst du einen neuen Monat ein:
 *   1. Einen neuen Block "JJJJ-MM": `...` anlegen (Komma nach dem vorherigen Block nicht vergessen).
 *   2. Pro Tag eine Zeile: Tag  Fajr  Shuruq  Dhuhr  Asr  Maghrib  Isha
 *      Die Zeiten werden mit Leerzeichen getrennt, Format H:MM oder HH:MM.
 *   3. Alte Monate dürfen stehen bleiben oder gelöscht werden.
 */
window.GEBETSPLAN = {
  "2026-12": `
     1  6:17  8:07  12:16  14:01  16:21  18:05
     2  6:18  8:08  12:16  14:00  16:20  18:04
     3  6:19  8:10  12:17  14:00  16:19  18:04
     4  6:20  8:11  12:17  14:00  16:19  18:03
     5  6:21  8:13  12:17  13:59  16:18  18:03
     6  6:23  8:14  12:18  13:59  16:18  18:03
     7  6:24  8:15  12:18  13:59  16:17  18:03
     8  6:25  8:17  12:19  13:59  16:17  18:02
     9  6:26  8:18  12:19  13:59  16:16  18:02
    10  6:27  8:19  12:20  13:58  16:16  18:02
    11  6:28  8:20  12:20  13:58  16:16  18:02
    12  6:29  8:21  12:20  13:58  16:16  18:02
    13  6:30  8:22  12:21  13:58  16:16  18:02
    14  6:31  8:23  12:21  13:58  16:16  18:02
    15  6:31  8:24  12:22  13:58  16:16  18:02
    16  6:33  8:25  12:22  13:58  16:16  18:02
    17  6:33  8:26  12:23  13:59  16:16  18:02
    18  6:34  8:27  12:23  13:59  16:16  18:03
    19  6:34  8:27  12:24  13:59  16:16  18:03
    20  6:35  8:28  12:24  14:00  16:16  18:03
    21  6:36  8:29  12:25  14:00  16:17  18:04
    22  6:36  8:29  12:25  14:00  16:17  18:04
    23  6:37  8:30  12:26  14:01  16:18  18:05
    24  6:37  8:30  12:26  14:01  16:18  18:05
    25  6:37  8:31  12:27  14:02  16:19  18:06
    26  6:38  8:31  12:27  14:02  16:19  18:06
    27  6:38  8:32  12:28  14:03  16:20  18:07
    28  6:38  8:31  12:28  14:04  16:21  18:08
    29  6:39  8:32  12:29  14:05  16:22  18:08
    30  6:39  8:32  12:29  14:05  16:22  18:09
    31  6:39  8:32  12:30  14:06  16:23  18:10
  `,
};
