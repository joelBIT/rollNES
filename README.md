# RollNES

RollNES is a website for games released for the Nintendo Entertainment System (NES). You can browse the games, read and write reviews, and play them in the browser. I created the emulator (also called RollNES) myself using JavaScript. It can be found in my _**nes-emulator**_ project here on GitHub. The site is built with React.

## Features

### Site
- Browse, search and filter games
- Game pages with details, ratings and player reviews
- Save favourite games
- User accounts with a dashboard

### Emulator
- Keyboard and gamepad support for two players, with configurable buttons
- Touch controls on tablets, for player 1
- Automatic or manual choice of TV system (NTSC or PAL)
- Progress is kept in the browser for games with battery saves
- Over 70 cartridge mappers, including expansion audio chips
- Runs in a Web Worker, with sound processed in an AudioWorklet

Playing requires a desktop or tablet browser. Tablets and other touch screens get on-screen controls for player 1. Sound requires HTTPS or localhost.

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
- Supabase (database, authentication and file storage)

## Screenshots



<img width="1817" height="853" alt="rollnes1" src="https://github.com/user-attachments/assets/233ead0a-e27c-46dd-a04a-6d5946e6cf29" />

<br>

<img width="1832" height="960" alt="rollnes2" src="https://github.com/user-attachments/assets/98429a48-8434-468d-b019-ddf06e58de7c" />
