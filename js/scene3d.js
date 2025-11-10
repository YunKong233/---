// 3D场景管理

class Revolver3D {
    constructor() {
        this.scene = null;
        this.camera = null;
        this.renderer = null;
        this.revolverGroup = null;
        this.cylinder = null; // 转轮
        this.chambers = []; // 6个弹槽
        this.currentChamber = 0;
        this.chamberStates = [false, false, false, false, false, false]; // 实弹状态
        this.revealedChambers = new Set();
        this.isRotating = false;
        this.animationId = null;
        
        this.init();
    }
    
    init() {
        const canvas = document.getElementById('revolver-canvas');
        if (!canvas) {
            console.error('Canvas element not found');
            return;
        }
        
        // 检查canvas是否可见
        const gameScreen = document.getElementById('game-screen');
        if (gameScreen && !gameScreen.classList.contains('active')) {
            // 如果游戏界面未显示，延迟初始化
            setTimeout(() => this.init(), 100);
            return;
        }
        
        // 创建场景
        this.scene = new THREE.Scene();
        this.scene.background = new THREE.Color(0x0a0a0a);
        
        // 创建相机（俯视角度）
        const width = canvas.clientWidth || 600;
        const height = canvas.clientHeight || 400;
        this.camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 1000);
        this.camera.position.set(0, 8, 12);
        this.camera.lookAt(0, 0, 0);
        
        // 创建渲染器
        this.renderer = new THREE.WebGLRenderer({ 
            canvas: canvas,
            antialias: true,
            alpha: true
        });
        this.renderer.setSize(width, height);
        this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2)); // 限制像素比以提高性能
        this.renderer.shadowMap.enabled = true;
        this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
        
        // 添加光源
        const ambientLight = new THREE.AmbientLight(0x404040, 0.6);
        this.scene.add(ambientLight);
        
        const directionalLight = new THREE.DirectionalLight(0xffffff, 0.8);
        directionalLight.position.set(5, 10, 5);
        directionalLight.castShadow = true;
        directionalLight.shadow.mapSize.width = 1024; // 降低阴影分辨率以提高性能
        directionalLight.shadow.mapSize.height = 1024;
        this.scene.add(directionalLight);
        
        // 添加补充光源
        const fillLight = new THREE.DirectionalLight(0xffffff, 0.3);
        fillLight.position.set(-5, 5, -5);
        this.scene.add(fillLight);
        
        // 创建左轮手枪模型
        this.createRevolver();
        
        // 开始动画循环
        this.animate();
        
        // 响应窗口大小变化
        window.addEventListener('resize', () => this.onWindowResize());
    }
    
    createRevolver() {
        // 创建左轮手枪组
        this.revolverGroup = new THREE.Group();
        
        // 创建转轮主体（外圈）
        const cylinderGeometry = new THREE.CylinderGeometry(2, 2, 0.5, 32);
        const cylinderMaterial = new THREE.MeshStandardMaterial({
            color: 0x333333,
            metalness: 0.8,
            roughness: 0.2
        });
        this.cylinder = new THREE.Mesh(cylinderGeometry, cylinderMaterial);
        this.cylinder.rotation.x = Math.PI / 2;
        this.cylinder.castShadow = true;
        this.cylinder.receiveShadow = true;
        this.revolverGroup.add(this.cylinder);
        
        // 创建6个弹槽
        const chamberRadius = 0.3;
        const chamberDepth = 0.4;
        const revolverRadius = 1.5;
        
        for (let i = 0; i < 6; i++) {
            const angle = (i * Math.PI * 2) / 6;
            const x = Math.cos(angle) * revolverRadius;
            const z = Math.sin(angle) * revolverRadius;
            
            // 弹槽孔
            const chamberHoleGeometry = new THREE.CylinderGeometry(
                chamberRadius, 
                chamberRadius, 
                chamberDepth, 
                16
            );
            const chamberHoleMaterial = new THREE.MeshStandardMaterial({
                color: 0x1a1a1a,
                metalness: 0.5,
                roughness: 0.5
            });
            const chamberHole = new THREE.Mesh(chamberHoleGeometry, chamberHoleMaterial);
            chamberHole.rotation.x = Math.PI / 2;
            chamberHole.position.set(x, 0, z);
            chamberHole.castShadow = true;
            this.revolverGroup.add(chamberHole);
            
            // 子弹（初始为空）
            const bulletGeometry = new THREE.CylinderGeometry(
                chamberRadius * 0.7,
                chamberRadius * 0.7,
                chamberDepth * 0.6,
                16
            );
            const bulletMaterial = new THREE.MeshStandardMaterial({
                color: 0x444444,
                metalness: 0.9,
                roughness: 0.1,
                emissive: 0x000000
            });
            const bullet = new THREE.Mesh(bulletGeometry, bulletMaterial);
            bullet.rotation.x = Math.PI / 2;
            bullet.position.set(x, 0, z);
            bullet.userData.index = i;
            bullet.userData.isLive = false;
            this.chambers.push(bullet);
            this.revolverGroup.add(bullet);
        }
        
        // 创建枪身主体
        const bodyGeometry = new THREE.BoxGeometry(1, 0.8, 3);
        const bodyMaterial = new THREE.MeshStandardMaterial({
            color: 0x2a2a2a,
            metalness: 0.7,
            roughness: 0.3
        });
        const body = new THREE.Mesh(bodyGeometry, bodyMaterial);
        body.position.set(0, -0.5, -1);
        body.castShadow = true;
        body.receiveShadow = true;
        this.revolverGroup.add(body);
        
        // 创建枪管
        const barrelGeometry = new THREE.CylinderGeometry(0.2, 0.2, 2, 16);
        const barrelMaterial = new THREE.MeshStandardMaterial({
            color: 0x1a1a1a,
            metalness: 0.9,
            roughness: 0.1
        });
        const barrel = new THREE.Mesh(barrelGeometry, barrelMaterial);
        barrel.rotation.z = Math.PI / 2;
        barrel.position.set(0, -0.5, -2.5);
        barrel.castShadow = true;
        this.revolverGroup.add(barrel);
        
        // 创建枪口
        const muzzleGeometry = new THREE.CylinderGeometry(0.25, 0.2, 0.3, 16);
        const muzzle = new THREE.Mesh(muzzleGeometry, barrelMaterial);
        muzzle.rotation.z = Math.PI / 2;
        muzzle.position.set(0, -0.5, -3.6);
        this.revolverGroup.add(muzzle);
        
        // 添加到场景
        this.scene.add(this.revolverGroup);
        
        // 添加地面（可选，用于阴影）
        const planeGeometry = new THREE.PlaneGeometry(20, 20);
        const planeMaterial = new THREE.MeshStandardMaterial({
            color: 0x0a0a0a,
            roughness: 0.8
        });
        const plane = new THREE.Mesh(planeGeometry, planeMaterial);
        plane.rotation.x = -Math.PI / 2;
        plane.position.y = -1;
        plane.receiveShadow = true;
        this.scene.add(plane);
    }
    
    // 更新弹槽状态
    updateChambers(chamberStates, currentChamber, revealedChambers) {
        this.chamberStates = chamberStates;
        this.currentChamber = currentChamber;
        this.revealedChambers = revealedChambers || new Set();
        
        this.chambers.forEach((bullet, index) => {
            const isLive = chamberStates[index];
            bullet.userData.isLive = isLive;
            
            // 更新子弹材质
            const material = bullet.material;
            if (isLive) {
                // 实弹：红色/橙色
                material.color.setHex(0xff4444);
                material.emissive.setHex(0x330000);
            } else {
                // 空弹：灰色
                material.color.setHex(0x444444);
                material.emissive.setHex(0x000000);
            }
            
            // 当前弹槽高亮
            if (index === currentChamber) {
                material.emissive.setHex(0x333300); // 黄色高亮
                bullet.scale.set(1.2, 1.2, 1.2);
            } else {
                bullet.scale.set(1, 1, 1);
            }
            
            // 已查看的弹槽显示边框效果
            if (this.revealedChambers.has(index)) {
                if (isLive) {
                    material.emissive.setHex(0x660000);
                } else {
                    material.emissive.setHex(0x003300);
                }
            }
        });
    }
    
    // 旋转转轮
    rotateChambers() {
        if (this.isRotating) return;
        
        this.isRotating = true;
        const targetRotation = this.revolverGroup.rotation.y + (Math.PI * 2 / 6);
        const startRotation = this.revolverGroup.rotation.y;
        const duration = 500; // 500ms
        const startTime = Date.now();
        
        const animate = () => {
            const elapsed = Date.now() - startTime;
            const progress = Math.min(elapsed / duration, 1);
            
            // 使用缓动函数
            const easeProgress = 1 - Math.pow(1 - progress, 3);
            this.revolverGroup.rotation.y = startRotation + (targetRotation - startRotation) * easeProgress;
            
            if (progress < 1) {
                requestAnimationFrame(animate);
            } else {
                this.revolverGroup.rotation.y = targetRotation;
                // 归一化旋转角度
                this.revolverGroup.rotation.y = this.revolverGroup.rotation.y % (Math.PI * 2);
                this.isRotating = false;
            }
        };
        
        animate();
    }
    
    // 射击效果
    shootEffect() {
        // 枪口闪光
        const flashGeometry = new THREE.SphereGeometry(0.3, 16, 16);
        const flashMaterial = new THREE.MeshBasicMaterial({
            color: 0xffff00,
            transparent: true,
            opacity: 0.9
        });
        const flash = new THREE.Mesh(flashGeometry, flashMaterial);
        flash.position.set(0, -0.5, -3.6);
        this.scene.add(flash);
        
        // 闪光动画
        let opacity = 0.9;
        const startTime = Date.now();
        const flashAnimate = () => {
            const elapsed = Date.now() - startTime;
            opacity = Math.max(0, 0.9 - (elapsed / 200));
            flashMaterial.opacity = opacity;
            flash.scale.set(1 + elapsed / 100, 1 + elapsed / 100, 1 + elapsed / 100);
            
            if (opacity > 0) {
                requestAnimationFrame(flashAnimate);
            } else {
                this.scene.remove(flash);
                flashGeometry.dispose();
                flashMaterial.dispose();
            }
        };
        flashAnimate();
        
        // 后坐力动画
        const originalPosition = this.revolverGroup.position.clone();
        const recoilDistance = 0.15;
        const recoilStartTime = Date.now();
        
        const recoilAnimate = () => {
            const elapsed = Date.now() - recoilStartTime;
            if (elapsed < 100) {
                // 后坐
                const progress = elapsed / 100;
                const recoil = Math.sin(progress * Math.PI) * recoilDistance;
                this.revolverGroup.position.z = originalPosition.z + recoil;
                requestAnimationFrame(recoilAnimate);
            } else if (elapsed < 300) {
                // 恢复
                const progress = (elapsed - 100) / 200;
                const recoil = Math.cos(progress * Math.PI / 2) * recoilDistance;
                this.revolverGroup.position.z = originalPosition.z + recoil;
                requestAnimationFrame(recoilAnimate);
            } else {
                this.revolverGroup.position.copy(originalPosition);
            }
        };
        recoilAnimate();
    }
    
    // 重置场景
    reset() {
        this.currentChamber = 0;
        this.chamberStates = [false, false, false, false, false, false];
        this.revealedChambers.clear();
        this.revolverGroup.rotation.y = 0;
        this.updateChambers(this.chamberStates, this.currentChamber, this.revealedChambers);
    }
    
    // 动画循环
    animate() {
        this.animationId = requestAnimationFrame(() => this.animate());
        
        // 缓慢旋转展示（可选）
        // this.revolverGroup.rotation.y += 0.005;
        
        this.renderer.render(this.scene, this.camera);
    }
    
    // 窗口大小变化处理
    onWindowResize() {
        const canvas = document.getElementById('revolver-canvas');
        if (!canvas) return;
        
        const width = canvas.clientWidth || 600;
        const height = canvas.clientHeight || 400;
        
        this.camera.aspect = width / height;
        this.camera.updateProjectionMatrix();
        this.renderer.setSize(width, height);
    }
    
    // 清理资源
    dispose() {
        if (this.animationId) {
            cancelAnimationFrame(this.animationId);
        }
        
        // 清理几何体和材质
        this.scene.traverse((object) => {
            if (object instanceof THREE.Mesh) {
                object.geometry.dispose();
                if (object.material instanceof THREE.Material) {
                    object.material.dispose();
                }
            }
        });
        
        if (this.renderer) {
            this.renderer.dispose();
        }
    }
}

// 创建全局3D场景实例
let revolver3D = null;

// 初始化3D场景（在游戏界面显示时）
function initRevolver3D() {
    if (!revolver3D) {
        revolver3D = new Revolver3D();
    } else {
        // 如果已存在，确保canvas尺寸正确
        revolver3D.onWindowResize();
    }
    return revolver3D;
}

// 获取3D场景实例
function getRevolver3D() {
    return revolver3D;
}

