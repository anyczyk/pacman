var config = {
    type: Phaser.AUTO,
    width: 800,
    height: 600,
    physics: {
        default: 'arcade',
        arcade: {
            gravity: { y: 0 },
            debug: false
        }
    },
    scene: {
        preload: preload,
        create: create,
        update: update
    }
};

var game = new Phaser.Game(config);

function preload () {
    this.load.spritesheet('spritesheet', 'spritesheet.png', { frameWidth: 32, frameHeight: 32 });
}

var map = [
    [1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],
    [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
    [1,0,1,1,0,1,1,1,0,1,1,0,1,1,1,0,1,1,0,1],
    [1,0,1,1,0,1,1,1,0,1,1,0,1,1,1,0,1,1,0,1],
    [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
    [1,0,1,1,0,1,0,1,1,1,1,1,0,1,0,1,1,0,1,1],
    [1,0,0,0,0,1,0,0,0,1,1,0,0,0,0,1,0,0,0,1],
    [1,1,1,1,0,1,1,1,0,1,1,0,1,1,1,1,0,1,1,1],
    [1,1,1,1,0,1,0,0,0,0,0,0,0,0,0,1,0,1,1,1],
    [1,1,1,1,0,1,0,1,1,2,2,1,1,0,0,1,0,1,1,1],
    [1,0,0,0,0,0,0,1,2,2,2,2,1,0,0,0,0,0,0,1],
    [1,1,1,1,0,1,0,1,1,1,1,1,1,0,0,1,0,1,1,1],
    [1,1,1,1,0,1,0,0,0,0,0,0,0,0,0,1,0,1,1,1],
    [1,1,1,1,0,1,0,1,1,1,1,1,1,0,0,1,0,1,1,1],
    [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
    [1,0,1,1,0,1,1,1,0,1,1,0,1,1,1,0,1,1,0,1],
    [1,0,0,1,0,0,0,0,0,0,0,0,0,0,0,0,1,0,0,1],
    [1,1,0,1,0,1,0,1,1,1,1,1,0,1,0,1,0,1,0,1],
    [1,0,0,0,0,1,0,0,0,1,1,0,0,0,0,1,0,0,0,1],
    [1,0,1,1,1,1,1,1,0,1,1,0,1,1,1,1,1,1,0,1],
    [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
    [1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],
];

var pacman;
var dots;
var walls;
var cursors;
var ghosts;
var score = 0;
var lives = 3;
var scoreText;
var livesText;

function create () {
    cursors = this.input.keyboard.createCursorKeys();
    var mapObj = this.make.tilemap({ data: map, tileWidth: 32, tileHeight: 32 });
    var tiles = mapObj.addTilesetImage('spritesheet');
    walls = mapObj.createLayer(0, tiles, 0, 0);
    walls.setCollision(1);

    dots = this.physics.add.staticGroup();
    for (var i = 0; i < map.length; i++) {
        for (var j = 0; j < map[i].length; j++) {
            if (map[i][j] === 0) {
                dots.create(j * 32 + 16, i * 32 + 16, 'spritesheet', 8).setOrigin(0.5,0.5).setSize(8,8);
            }
        }
    }

    pacman = this.physics.add.sprite(48, 48, 'spritesheet', 0);
    this.physics.add.collider(pacman, walls);
    this.physics.add.overlap(pacman, dots, eatDot, null, this);

    ghosts = this.physics.add.group();
    ghosts.create(208, 208, 'spritesheet', 4);
    ghosts.create(240, 208, 'spritesheet', 6);
    ghosts.create(208, 240, 'spritesheet', 5);
    ghosts.create(240, 240, 'spritesheet', 7);

    this.physics.add.collider(ghosts, walls);
    this.physics.add.collider(pacman, ghosts, hitGhost, null, this);

    this.anims.create({
        key: 'pacman-left',
        frames: this.anims.generateFrameNumbers('spritesheet', { start: 0, end: 1 }),
        frameRate: 10,
        repeat: -1
    });
    this.anims.create({
        key: 'pacman-right',
        frames: this.anims.generateFrameNumbers('spritesheet', { start: 2, end: 3 }),
        frameRate: 10,
        repeat: -1
    });
    this.anims.create({
        key: 'pacman-up',
        frames: this.anims.generateFrameNumbers('spritesheet', { start: 4, end: 5 }),
        frameRate: 10,
        repeat: -1
    });
    this.anims.create({
        key: 'pacman-down',
        frames: this.anims.generateFrameNumbers('spritesheet', { start: 6, end: 7 }),
        frameRate: 10,
        repeat: -1
    });

    scoreText = this.add.text(16, 16, 'Score: 0', { fontSize: '32px', fill: '#fff' });
    livesText = this.add.text(600, 16, 'Lives: 3', { fontSize: '32px', fill: '#fff' });
}

function eatDot (pacman, dot) {
    dot.disableBody(true, true);
    score += 10;
    scoreText.setText('Score: ' + score);
}

function hitGhost (pacman, ghost) {
    lives--;
    livesText.setText('Lives: ' + lives);

    if (lives === 0) {
        this.physics.pause();
        pacman.setTint(0xff0000);
    } else {
        pacman.setPosition(32, 32);
    }
}

function update () {
    ghosts.children.iterate(function (ghost) {
        this.physics.moveToObject(ghost, pacman, 100);
    }, this);

    pacman.body.setVelocity(0);

    if (cursors.left.isDown) {
        pacman.body.setVelocityX(-150);
        pacman.anims.play('pacman-left', true);
    } else if (cursors.right.isDown) {
        pacman.body.setVelocityX(150);
        pacman.anims.play('pacman-right', true);
    }

    if (cursors.up.isDown) {
        pacman.body.setVelocityY(-150);
        pacman.anims.play('pacman-up', true);
    } else if (cursors.down.isDown) {
        pacman.body.setVelocityY(150);
        pacman.anims.play('pacman-down', true);
    }
}
