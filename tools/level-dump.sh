#!/usr/bin/env bash
# Compact dump of a Unity level: room decor as a diff against Level1, then everything else.
# Usage (from the project root): bash tools/level-dump.sh 42
n=$1
dec(){ node tools/unity/dump-scene.mjs Assets/Scenes/Level$1.unity 2>&1 | awk '/^● Sticks/{s=1} /^● Grass/{s=1} /^[●◆]/ && !/Sticks|Grass/{s=0} s' | sed 's/#[0-9]*//'; }
echo "== L$n decor diff vs L1"; diff <(dec 1) <(dec $n) | grep '^[<>]'
node tools/unity/dump-scene.mjs Assets/Scenes/Level$n.unity 2>&1 | awk '/^● Sticks/{s=1;next} /^● Grass/{s=1;next} /^[●◆]/{s=0} !s' \
 | grep -v "Global Light\|EventSystem\|^● Camera\|Camera ortho\|^● Bg\|bg.png#\|T pos (0, 0, 0) scale (1, 1, 1)\|T pos (0, 0, -10)\|scale (0.86, 0.7, 0)" \
 | sed 's/m_LocalPosition.z=0; //; s/m_LocalRotation.w=1; m_LocalRotation.x=0; m_LocalRotation.y=0; m_LocalRotation.z=0//; s/m_LocalRotation.x=0; m_LocalRotation.y=0; //; s/#[0-9]*//; s/m_LocalScale.z=[0-9.]*; //'
