# Bayline Summer Beach WebGPU · 晴空海湾 750m 滑板公园 × 盛夏沙滩实时车辙

[![Live Demo](https://img.shields.io/badge/Play%20Online-GitHub%20Pages-blue)](https://fanhhh1103.github.io/bayline-summer-beach-webgpu/)
[![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)](LICENSE)

Real-time WebGPU + Three.js seaside playground extending our 750m coastal skatepark boardwalk directly down a wooden ramp onto a sunlit summer beach with persistent 3072×2048 GPU sand heightfield deformation (862.45m end-to-end, fully drivable both ways!). Ride Hakimi's sidecar motorcycle with Dafeiyu down onto the wet sand, carve real-time 3D tracks, smack beach balls, and turn right around to drive back up the entire 750m coastal track!

延续此前 750 米海湾滑板公园打造的 WebGPU 实时沙地物理扩建版（全线 862.45 米双向连通）：从滑板平台顺木坡直冲盛夏沙滩，哈基米骑三蹦子载大肥鱼在湿沙上实时压出立体车辙、撞飞沙滩球，掉头还能顺木坡开回后面的 750 米海湾跑道！

![Preview](preview.jpg)

## Play Online / 在线试玩

- **Play Now / 直接开骑** (requires WebGPU — Chrome / Edge / Safari 26+): https://fanhhh1103.github.io/bayline-summer-beach-webgpu/

### Controls / 操作方式
- **`W` `A` `S` `D` / Arrow Keys**：Drive (works both on the beach and back up the 750m boardwalk!) / 驾驶（沙滩与 750m 栈道双向可开）
- **`Shift` + `W`**：Sprint / 冲刺扬沙
- **`Space` + Steer**：Drift / 漂移甩尾
- **`C`**：Switch camera / 切换机位
- **`R`**：Reset sand tracks & return to skatepark / 抹平沙滩并回到平台
- **`H`**：Hide or show HUD / 隐藏界面

## Run Locally / 本地运行

```bash
python3 serve.py
```

## Credits & Licenses / 致谢与许可

- WebGPU real-time sand deformation inspiration: [@thomasma_labs](https://x.com/thomasma_labs/status/2130763326577868831)
- Music: Google Flow Music instrumental (`Saltwater Sprint`)
- Field audio recordings: 12 Freesound CC0 1.0 recordings (full manifest in `audio/sources.json`)
- Code: MIT License © 2026 Evan ([@evanpunk2077](https://x.com/evanpunk2077))
