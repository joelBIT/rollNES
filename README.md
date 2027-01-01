# RollNES

RollNES is a website for games released for the Nintendo Entertainment System (NES). You can browse the games, read and write reviews, and play them in the browser. I created the emulator (also called RollNES) myself using JavaScript. It can be found in my _**nes-emulator**_ project here on GitHub. The site is built with React.

## Features

### Site
- Browse, search and filter games
- Game pages with details, ratings and player reviews
- Save favourite games
- User accounts with a dashboard
- Game rooms, where two signed in users play together online

### Emulator
- Keyboard and gamepad support for two players, with configurable buttons
- Touch controls on tablets, for player 1
- Automatic or manual choice of TV system (NTSC or PAL)
- Progress is kept in the browser for games with battery saves
- Over 70 cartridge mappers, including expansion audio chips
- Runs in a Web Worker, with sound processed in an AudioWorklet

Playing requires a desktop or tablet browser. Tablets and other touch screens get on-screen controls for player 1. Sound requires HTTPS or localhost.

## Playing together

Signed in users find the game rooms behind the people icon in the header.

1. Choose a game for two players and create a room. You are player 1, and the game runs in your browser.
2. Another user joins the room from the list and clicks **Play as player 2**.

The guest gets the picture and sound from the host's browser, and sends back button presses, directly between the two over WebRTC. Supabase Realtime is used to set up the connection.

- The guest needs a keyboard or gamepad, and uses the player 1 controls.
- The host has to keep the window visible, as the game pauses when it is hidden.
- Some games for two players take turns, so the guest's buttons only work during their turn.
- There is no TURN relay server, so players behind strict networks may not be able to connect.
- A user can create up to 10 rooms an hour.

## Controls

These are the default keys. They can be changed in the **Controller** tab of a game page.

| Button | Player 1 | Player 2 |
|--------|----------|----------|
| Up, Down, Left, Right | Arrow keys | U, J, H, K |
| A | Z | G |
| B | X | F |
| Start | S | T |
| Select | A | R |

The first gamepad you use belongs to player 1 and the next one to player 2.

## Built with

- React 19, React Router and TypeScript
- Vite
- Supabase (database, authentication, file storage and Realtime)
- WebRTC, for playing together

## Screenshots



<img width="1817" height="853" alt="rollnes1" src="https://github.com/user-attachments/assets/233ead0a-e27c-46dd-a04a-6d5946e6cf29" />

<br>

<img width="1832" height="960" alt="rollnes2" src="https://github.com/user-attachments/assets/98429a48-8434-468d-b019-ddf06e58de7c" />
