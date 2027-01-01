![Mimar, a map editor for FiveM](images/cover-en.jpg)

# Mimar

Mimar is a free Windows program for making FiveM maps. It opens the GTA V map itself so you can change it, and it saves a resource, `fxmanifest.lua` included, that your server can start. You can use it in English or Arabic.

[Website](https://iitmt.github.io/mimar/en/) · [Download for Windows](https://github.com/iitmt/mimar/releases/latest/download/Mimar-win64.zip) · [Releases](https://github.com/iitmt/mimar/releases) · [Report a problem](https://github.com/iitmt/mimar/issues)

## What you can do with it

Open the whole map of the game, fly over it and come down on any street, or load only the place you need. Anything on the street can be removed, moved or copied, and any door can be locked, opened for everyone or taken out.

![Los Santos from above, inside the program](images/whole.webp)

The buildings can be cut too. Put an opening in a wall at the size you want, or take out one piece of the building, such as a sign or a staircase. The collision is cut along with it. Then pick one of the game's 387 interiors and click the opening, and the interior goes in behind it at the right angle and height.

Most doors on the game's buildings are only painted on the wall. Click one and it is cut out and hung again as a real door that looks the same, and players can open and close it. It can swing, slide or go up like a garage, with one leaf or two.

| Closed | Open |
|---|---|
| ![A door on a wall, closed](images/swing-off.webp) | ![The same door standing open](images/swing-on.webp) |

![Cutting a garage opening into the wall of a warehouse](images/cut-app-en.webp)

| Before | After |
|---|---|
| ![The warehouse with its steel shutters closed](images/cut-before.webp) | ![The same warehouse with the workshop showing behind the openings](images/cut-after.webp) |

For a room of your own, drag on the ground from corner to corner. It can be any size, with doors and windows where you want them, and it is solid on every side.

To build on a spot that is already taken, draw a box around it. What stands inside is removed, buildings that reach out of the box are cut at its edge, and the ground stays. Then draw a hangar or a yard there at the size you need. A yard can be a parking lot, a helipad or the apron of an airfield, and the doors of the hangar slide open for players who press E. You can turn almost any other object into a sliding gate the same way, and paint the buildings of the game in your own colors.

| Closed | Open |
|---|---|
| ![A hangar on a desert airfield, closed](images/hangar-off.webp) | ![The same hangar with its doors open](images/hangar-on.webp) |

Press Collision to color everything that stops the player. What nobody can see is red, and a click removes it. Before the map is saved, Mimar also checks the places you changed and tells you where the player could fall under the map.

![A shop whose things were taken out, with the collision they left behind in red](images/solid-en.webp)

You can place the game's own objects, 268 objects that were made for Mimar (majlis seating, a cafe, a garage, checkpoints), and 19,136 more from open libraries: Sketchfab, Poly Haven, Google Scanned Objects and Amazon Berkeley Objects. There is military gear, restaurants, police, cars, hospitals and furniture. Search for one, click it, and it is downloaded and converted for you.

Any object can be cut as you like. Draw a line, a rectangle, a circle or your own shape on it, and what you cut out is removed or becomes a piece of its own. Then select several objects and merge them into one. The new object gets a collision that fits it. You can take back single cuts, take it apart again or save it to your own files and use it in other maps.

| Before | After |
|---|---|
| ![A closed container on a parking lot](images/shape-before.webp) | ![The same container cut open and merged into a coffee stand](images/shape-after.webp) |

You can also make an object from a picture of a logo, from words or from a drawing. Make it solid, layered, neon, a board or a round emblem, and put it on a pole, a base or a wall.

![A logo turned into an object, inside the program](images/logo-app-en.webp)

Select an object and `+` signs appear around it. A click puts a copy right beside it, and pulling the sign makes a whole row, or an area while you hold Shift. Objects that are already on the map can be lined up side by side with one button.

![One barrier being pulled into a row that closes the street](images/beside-en.webp)

Your own models work as well. Drop a GLB, GLTF, FBX, OBJ, DAE, STL, PLY, 3DS, 3MF, WRL, VOX or OFF file on the window, zipped or not, and it becomes a YDR. Blender files have to be exported to GLB first.

If a map you downloaded doesn't load, open its folder and press repair. Mimar sorts the files, writes a new manifest and renames what the server would refuse. It repairs ground that looks blurry because another map changed the files of that area. It also finds objects that show in an editor and not in the game, and objects without working collision. You can pick your whole maps folder and check everything in it at once. The originals are kept, and one button puts them back.

You can also hand it a few files from different places, for example a `ydr`, its `ytyp` and a `ymap`. Mimar finds out what belongs together, repairs it as one and packs a zip that is ready to send. The files you gave it stay as they are.

Mimar opens `ymap`, `ymap.xml` and Menyoo files too.

![The Mimar editor with a gun shop open from above](images/app-en.webp)

## Running it

Download the zip, unpack it and open `Mimar.exe`. There is nothing to install. The button next to the logo changes the language. You need 64-bit Windows 10 or 11. The game's map, objects and interiors also need GTA V Legacy on the same PC, and the rest works without it.

The program has no digital signature, so Windows may warn you the first time. Click More info, then Run anyway.

## Before you start

- Mimar only reads the GTA V files. All your changes go into the resource.
- Removing things inside an interior and locking doors is done by a small script that is saved with the resource, `map_changes.lua`.
- The licenses of most library objects ask for credit, so the map is saved with a file called `object_credits.txt`. Keep it there if you publish the map.

## About this repository

This page is for the download, the pictures and problem reports. The source code of Mimar is not published here.

## Developer

Tameem Mubarak

<img src="images/logos/tameem.webp" width="20" height="20" alt=""> [My website](https://tameem-mubarak.netlify.app/) &nbsp; <img src="images/logos/linkedin.webp" width="20" height="20" alt=""> [LinkedIn](https://www.linkedin.com/in/tamim-mubarak) &nbsp; <img src="images/logos/github.webp" width="20" height="20" alt=""> [GitHub](https://github.com/iitmt)

## Credits

Reading and writing the game's files is built on [CodeWalker](https://github.com/dexyfex/CodeWalker) by dexyfex. Its source was published for educational purposes. The other licenses are in `LICENSES.txt`.

Mimar is not affiliated with Rockstar Games or Cfx.re, and it contains no GTA V files.
