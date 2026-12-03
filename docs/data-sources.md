# Site data sources and review notes

Sources checked on 2026-11-19. Descriptions are short original English summaries with Japanese equivalents, not quotations. Site names in the requested roster are retained; `listing` uses the full English property title published by UNESCO (including UNESCO's unaccented “Horyu-ji”).

## Coordinates and listing metadata

Coordinates are longitude/latitude in WGS84 decimal degrees, converted from UNESCO's degrees/minutes/seconds tables and rounded to six decimal places. These are representative site points, not visitor entrances or routing destinations. `coords_verified: true` records high confidence based on the published component reference point; it does not mean a field survey or a boundary survey was performed.

- [UNESCO Kyoto listing](https://whc.unesco.org/en/list/688/) and [component coordinates](https://whc.unesco.org/en/list/688/maps/): 17 features, using components 688-001 through 688-017 in the requested order; inscription 1994.
- [UNESCO Nara listing](https://whc.unesco.org/en/list/870/) and [component coordinates](https://whc.unesco.org/en/list/870/maps/): eight requested features; inscription 1998. The coordinate table combines Kasuga Taisha and its forest in entry 870-003, while the listing narrative describes the shrine and forest separately.
- [UNESCO Horyu-ji listing](https://whc.unesco.org/en/list/660/) and [component coordinates](https://whc.unesco.org/en/list/660/maps/): Hōryū-ji uses 660-001 and Hokki-ji uses 660-002; inscription 1993.
- [UNESCO Mozu-Furuichi listing](https://whc.unesco.org/en/list/1593/) and [component coordinates](https://whc.unesco.org/en/list/1593/maps/): the three requested representative tombs only; inscription 2019. Component identifiers below reflect the table as retrieved.

| Feature | UNESCO coordinate entry |
| --- | --- |
| Tōdai-ji | 870-001 |
| Kōfuku-ji | 870-002 |
| Kasuga Taisha | 870-003 |
| Kasugayama Primeval Forest | Separate approximate point; see TODO below |
| Gangō-ji | 870-004 |
| Yakushi-ji | 870-005 |
| Tōshōdai-ji | 870-006 |
| Heijō Palace Site | 870-007, Nara Palace Site |
| Daisen Kofun | 1593bis-002, Nintoku-tenno-ryo Kofun, Chayama Kofun and Daianjiyama Kofun |
| Kamiishizu Misanzai Kofun | 1593bis-015, Richu-tenno-ryo Kofun |
| Konda Gobyōyama Kofun | 1593bis-033, Ojin-tenno-ryo Kofun, Konda-maruyama Kofun and Futatsuzuka Kofun |

The tomb aliases identify the requested sites; they are not claims of archaeologically proven occupants. Grouped UNESCO entries do not add extra tomb features to this dataset.

## Names and descriptions

UNESCO's listing narratives support the heritage context. The following reference tables were also consulted for Japanese names and concise individual site characteristics:

- [Kyoto monument reference table](https://en.wikipedia.org/wiki/Historic_Monuments_of_Ancient_Kyoto): the 17 Kyoto listing sites, including the Enryaku-ji feature assigned to `shiga`.
- [Nara monument reference table](https://en.wikipedia.org/wiki/Historic_Monuments_of_Ancient_Nara): temple names and characteristics, shrine/forest relationship, and palace site.
- [Mozu tomb reference table](https://en.wikipedia.org/wiki/Mozu_Tombs): Daisen and Kamiishizu Misanzai Japanese names and aliases.
- [誉田御廟山古墳 reference](https://ja.wikipedia.org/wiki/誉田御廟山古墳): Konda Gobyōyama Japanese name and Ōjin alias.

`city` is a project grouping, not necessarily the municipality: Uji sites use `kyoto`, Ikaruga sites use `nara`, and Sakai/Habikino sites use `osaka` as requested.

## Outstanding human review

- TODO: Confirm the separate Kasugayama Primeval Forest point at latitude 34.683, longitude 135.865 against the inscribed forest boundary. It is an approximate map reference east of the shrine, not a sourced UNESCO component coordinate, and remains `coords_verified: false`.
- Photo metadata is now imported from the Commons API using the user-selected files in `photo-picks.json`. See [the import report](photo-fetch-report.json) for selected files, licences, unmatched names and incomplete metadata. Author credits and thumbnail URLs come from the API, not reference-page thumbnails. Unresolved records retain null photo fields.
- Use [the generated review table](data-review.md) to spot-check all points. In particular, large temple grounds, the forest and tombs should not be treated as walkable destinations at their reference coordinates.

No Kii Mountain Range sites, Himeji or other Kansai listings are included.

## Walking-distance transit snapshot

The snapshot was generated on 2026-12-03 from reviewed [OpenStreetMap](https://www.openstreetmap.org/copyright) node IDs and the [Valhalla pedestrian routing API](https://github.com/valhalla/valhalla/blob/master/docs/docs/api/openapi.yaml). It is a partial, manually curated set of named stops, not a complete stop inventory or a live service feed. No timetable or service availability is checked. These are routing estimates and may differ from accessible paths, temporary closures or real walking distance.

| Heritage origin | Reviewed public access point | Included stop groups |
| --- | --- | ---: |
| Nijō Castle | [OSM main entrance node 3817091969](https://www.openstreetmap.org/node/3817091969) | 16 |
| Nishi Hongan-ji | [OSM public main gate node 3761279103](https://www.openstreetmap.org/node/3761279103) | 16 |
| Ninna-ji | [OSM surveyed gate node 3781747331](https://www.openstreetmap.org/node/3781747331), on a footway beside Niō Gate | 16 |
| Tō-ji | [OSM surveyed West Gate node 3647133194](https://www.openstreetmap.org/node/3647133194) | 16 |
| Tōdai-ji | [OSM main entrance node 737367061](https://www.openstreetmap.org/node/737367061) | 7 |

These access points were desk-reviewed from OSM entrance tags and nearby mapped paths, not surveyed on site. Rail results use mapped subway or train station entrances; bus results use mapped boarding points. The curated IDs and platform groupings are in [transit-reviewed.json](transit-reviewed.json). The generator fetches each OSM node, uses Valhalla's pedestrian matrix to choose the nearest platform per group, and saves route geometry from the pedestrian route API. Results are capped at 10 rail and 10 bus groups per origin. If a site has no reviewed public access point, the app does not infer walking distances from its UNESCO reference coordinate. Refresh the snapshot manually when access, stop locations or paths change.
