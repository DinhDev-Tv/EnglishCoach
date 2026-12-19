// =============================================================================
// EnglishCoach Full-Stack CI/CD Pipeline (GitHub Auth Pull -> Build -> Windows Server)
// - SCM     : GitHub Private/Public Repo via Jenkins Credentials (Personal Access Token)
// - Backend : Node.js Express API running as Windows Service (EnglishCoachAPI)
// - Frontend: React + Vite static SPA hosted on IIS (URL Rewrite + ARR proxy)
// - Database: SQL Server (EnglishFlashcardDB) via idempotent initDb.js
// =============================================================================

pipeline {
    agent any

    options {
        skipDefaultCheckout(true)
        timestamps()
        disableConcurrentBuilds()
        timeout(time: 15, unit: 'MINUTES')
        buildDiscarder(logRotator(numToKeepStr: '15'))
    }

    parameters {
        string(
            name: 'GIT_REPO_URL',
            defaultValue: 'https://github.com/DinhDev-Tv/EnglishCoach.git',
            description: 'URL GitHub repository (HTTPS). Để trống nếu Job đã cấu hình sẵn Pipeline script from SCM.'
        )
        string(
            name: 'GIT_BRANCH',
            defaultValue: 'main',
            description: 'Nhánh GitHub cần pull về để build & deploy (VD: main, master, release)'
        )
        string(
            name: 'GIT_CREDENTIALS_ID',
            defaultValue: 'github-pat',
            description: 'ID của Credential (Username + GitHub Personal Access Token) đã tạo trong Jenkins Credentials'
        )
        choice(
            name: 'DEPLOY_TARGET',
            choices: ['both', 'backend', 'frontend'],
            description: 'Chọn thành phần cần triển khai (both = cả BE + FE)'
        )
        string(
            name: 'BACKEND_DIR',
            defaultValue: 'C:\\Project\\EnglishCoachApi',
            description: 'Thư mục Backend production trên Windows Server (chứa .env, logs/, tools/)'
        )
        string(
            name: 'FRONTEND_DIR',
            defaultValue: 'C:\\Project\\EnglishCoach',
            description: 'Thư mục Frontend IIS site trên Windows Server (chứa web.config)'
        )
        string(
            name: 'SERVICE_NAME',
            defaultValue: 'EnglishCoachAPI',
            description: 'Tên Windows Service Backend trong services.msc'
        )
        string(
            name: 'BACKEND_PORT',
            defaultValue: '4001',
            description: 'Port nội bộ Backend Node.js đang lắng nghe (IIS proxy /api/* -> port này)'
        )
        string(
            name: 'PUBLIC_SITE_URL',
            defaultValue: '',
            description: 'URL công khai để kiểm tra sau deploy (VD: https://devcoach.ap.vn — để trống nếu bỏ qua)'
        )
        booleanParam(
            name: 'RUN_DB_INIT',
            defaultValue: true,
            description: 'Chạy idempotent initDb.js (tạo bảng mới & seed từ vựng mới, KHÔNG xoá dữ liệu học viên cũ)'
        )
        booleanParam(
            name: 'FORCE_NPM_INSTALL',
            defaultValue: false,
            description: 'Bắt buộc chạy lại npm install cho Backend dù package.json không đổi'
        )
        booleanParam(
            name: 'OVERWRITE_WEB_CONFIG',
            defaultValue: false,
            description: 'Ghi đè lại web.config của IIS Frontend (mặc định giữ nguyên web.config đang chạy trên server)'
        )
    }

    environment {
        DEPLOY_SCRIPT = 'deploy\\windows-server\\deploy-from-jenkins.ps1'
        STAGING_FE_DIR = "${WORKSPACE}\\deploy\\jenkins-fe-staging"
    }

    stages {
        stage('0. GitHub Auth & Pull Code') {
            steps {
                script {
                    def repoUrl = (params.GIT_REPO_URL ?: '').trim()
                    def branchName = (params.GIT_BRANCH ?: 'main').trim()
                    def credId = (params.GIT_CREDENTIALS_ID ?: '').trim()

                    if (repoUrl && !repoUrl.contains('YOUR_GITHUB_USERNAME')) {
                        echo "[GIT] Authenticating with GitHub (credentialsId='${credId}') & pulling branch '${branchName}'..."
                        checkout([
                            $class: 'GitSCM',
                            branches: [[name: "*/${branchName}"]],
                            doGenerateSubmoduleConfigurations: false,
                            extensions: [
                                [$class: 'CleanBeforeCheckout'],
                                [$class: 'CloneOption', depth: 1, noTags: false, shallow: true, timeout: 10]
                            ],
                            userRemoteConfigs: [[
                                url: repoUrl,
                                credentialsId: credId
                            ]]
                        ])
                    } else if (scm != null && scm.getClass().getSimpleName() != 'NullSCM') {
                        echo '[GIT] Pulling code via Job SCM configuration...'
                        checkout scm
                    } else {
                        error 'Vui lòng điền GIT_REPO_URL (URL repo GitHub thật) hoặc cấu hình Pipeline script from SCM trong Jenkins Job!'
                    }

                    env.DEPLOY_GIT_COMMIT = powershell(
                        returnStdout: true,
                        script: 'git rev-parse --short HEAD'
                    ).trim()
                    env.DEPLOY_GIT_MSG = powershell(
                        returnStdout: true,
                        script: 'git log -1 --pretty=%s'
                    ).trim()

                    echo "[GIT] Checked out commit ${env.DEPLOY_GIT_COMMIT}: ${env.DEPLOY_GIT_MSG}"
                }
            }
        }

        stage('1. Pre-flight & Env Check') {
            steps {
                powershell '''
                    $ErrorActionPreference = 'Stop'
                    [Console]::OutputEncoding = [System.Text.Encoding]::UTF8

                    Write-Output "=== PRE-FLIGHT CHECK ==="
                    Write-Output ("Build      : #{0}" -f $env:BUILD_NUMBER)
                    Write-Output ("Branch     : {0}" -f $env:GIT_BRANCH)
                    Write-Output ("Commit     : {0} ({1})" -f $env:DEPLOY_GIT_COMMIT, $env:DEPLOY_GIT_MSG)
                    Write-Output ("Target     : {0}" -f $env:DEPLOY_TARGET)
                    Write-Output ("Node       : {0}" -f (node -v))
                    Write-Output ("NPM        : {0}" -f (npm -v))

                    if (-not (Test-Path $env:DEPLOY_SCRIPT)) {
                        throw "Khong tim thay script deploy: $($env:DEPLOY_SCRIPT)"
                    }

                    if ($env:DEPLOY_TARGET -in @('both', 'backend')) {
                        $envFile = Join-Path $env:BACKEND_DIR '.env'
                        if (-not (Test-Path $envFile)) {
                            throw "Thieu file .env production tai $envFile. Hay tao file .env truoc khi chay pipeline."
                        }
                        Write-Output "Verified Backend .env exists: $envFile"
                    }
                '''
            }
        }

        stage('2. CI Syntax Check (Backend)') {
            when {
                expression { params.DEPLOY_TARGET in ['both', 'backend'] }
            }
            steps {
                powershell '''
                    $ErrorActionPreference = 'Stop'
                    [Console]::OutputEncoding = [System.Text.Encoding]::UTF8

                    $jsFiles = Get-ChildItem -Path 'server\\src' -Filter '*.js' -Recurse
                    Write-Output ("Checking syntax for {0} backend JS files..." -f $jsFiles.Count)
                    foreach ($f in $jsFiles) {
                        & node --check $f.FullName
                        if ($LASTEXITCODE -ne 0) {
                            throw "Syntax check FAILED: $($f.FullName)"
                        }
                    }
                    Write-Output "All backend JS files passed syntax check."
                '''
            }
        }

        stage('3. CI Build Frontend (Vite)') {
            when {
                expression { params.DEPLOY_TARGET in ['both', 'frontend'] }
            }
            steps {
                powershell '''
                    $ErrorActionPreference = 'Continue'
                    [Console]::OutputEncoding = [System.Text.Encoding]::UTF8

                    # Ensure NODE_ENV=production is NOT set so npm installs devDependencies (vite, tailwindcss)
                    Remove-Item Env:NODE_ENV -ErrorAction SilentlyContinue
                    Remove-Item Env:VITE_API_BASE_URL -ErrorAction SilentlyContinue

                    Push-Location 'client'
                    try {
                        if (Test-Path 'package-lock.json') {
                            Write-Output '[FE] Installing dependencies (npm ci --include=dev --no-audit --no-fund)...'
                            & npm.cmd ci --include=dev --no-audit --no-fund
                        } else {
                            Write-Output '[FE] Installing dependencies (npm install --include=dev --no-audit --no-fund)...'
                            & npm.cmd install --include=dev --no-audit --no-fund
                        }
                        if ($LASTEXITCODE -ne 0) { throw "Frontend npm install failed ($LASTEXITCODE)." }

                        $viteCmd = Join-Path (Get-Location) 'node_modules\\.bin\\vite.cmd'
                        if (-not (Test-Path $viteCmd)) {
                            throw "Khong tim thay local vite tai $viteCmd sau khi npm install."
                        }

                        Write-Output "[FE] Building Vite production bundle -> $($env:STAGING_FE_DIR)..."
                        & $viteCmd build --outDir $env:STAGING_FE_DIR --emptyOutDir
                        if ($LASTEXITCODE -ne 0) { throw "Vite build failed ($LASTEXITCODE)." }
                    } finally {
                        Pop-Location
                    }

                    if (-not (Test-Path (Join-Path $env:STAGING_FE_DIR 'index.html'))) {
                        throw "Build output missing index.html!"
                    }
                    Write-Output '[FE] Vite build succeeded.'
                '''
            }
        }

        stage('4. CD Deploy Backend & DB Init') {
            when {
                expression { params.DEPLOY_TARGET in ['both', 'backend'] }
            }
            steps {
                powershell '''
                    $ErrorActionPreference = 'Stop'
                    $argsList = @(
                        '-NoProfile', '-ExecutionPolicy', 'Bypass',
                        '-File', $env:DEPLOY_SCRIPT,
                        '-Action', 'deploy-backend',
                        '-RepoRoot', $env:WORKSPACE,
                        '-BackendDir', $env:BACKEND_DIR,
                        '-ServiceName', $env:SERVICE_NAME,
                        '-BackendPort', $env:BACKEND_PORT,
                        '-BuildNumber', $env:BUILD_NUMBER,
                        '-GitCommit', $env:DEPLOY_GIT_COMMIT
                    )
                    if ($env:RUN_DB_INIT -eq 'true') { $argsList += '-RunDbInit' }
                    if ($env:FORCE_NPM_INSTALL -eq 'true') { $argsList += '-ForceNpmInstall' }

                    & powershell @argsList
                    if ($LASTEXITCODE -ne 0) {
                        throw "Backend deployment failed (exit code $LASTEXITCODE)."
                    }
                '''
            }
        }

        stage('5. CD Deploy Frontend (IIS)') {
            when {
                expression { params.DEPLOY_TARGET in ['both', 'frontend'] }
            }
            steps {
                powershell '''
                    $ErrorActionPreference = 'Stop'
                    $argsList = @(
                        '-NoProfile', '-ExecutionPolicy', 'Bypass',
                        '-File', $env:DEPLOY_SCRIPT,
                        '-Action', 'deploy-frontend',
                        '-RepoRoot', $env:WORKSPACE,
                        '-FrontendStagingDir', $env:STAGING_FE_DIR,
                        '-FrontendDir', $env:FRONTEND_DIR,
                        '-BackendPort', $env:BACKEND_PORT
                    )
                    if ($env:OVERWRITE_WEB_CONFIG -eq 'true') { $argsList += '-OverwriteWebConfig' }

                    & powershell @argsList
                    if ($LASTEXITCODE -ne 0) {
                        throw "Frontend deployment failed (exit code $LASTEXITCODE)."
                    }
                '''
            }
        }

        stage('6. Health Gate & Auto-Rollback') {
            steps {
                powershell '''
                    $ErrorActionPreference = 'Stop'
                    $argsList = @(
                        '-NoProfile', '-ExecutionPolicy', 'Bypass',
                        '-File', $env:DEPLOY_SCRIPT,
                        '-Action', 'verify',
                        '-RepoRoot', $env:WORKSPACE,
                        '-BackendDir', $env:BACKEND_DIR,
                        '-FrontendDir', $env:FRONTEND_DIR,
                        '-ServiceName', $env:SERVICE_NAME,
                        '-BackendPort', $env:BACKEND_PORT,
                        '-DeployTarget', $env:DEPLOY_TARGET
                    )
                    if (-not [string]::IsNullOrWhiteSpace($env:PUBLIC_SITE_URL)) {
                        $argsList += @('-PublicSiteUrl', $env:PUBLIC_SITE_URL.Trim())
                    }

                    & powershell @argsList
                    if ($LASTEXITCODE -ne 0) {
                        throw "Health gate failed (auto-rollback attempted if backend was deployed)."
                    }
                '''
            }
        }
    }

    post {
        always {
            powershell '''
                if (Test-Path $env:STAGING_FE_DIR) {
                    Remove-Item -Path $env:STAGING_FE_DIR -Recurse -Force -ErrorAction SilentlyContinue
                }
            '''
        }
        success {
            echo "=================================================================="
            echo "DEPLOY SUCCESS — EnglishCoach Build #${env.BUILD_NUMBER}"
            echo "Commit  : ${env.DEPLOY_GIT_COMMIT} (${env.DEPLOY_GIT_MSG})"
            echo "Target  : ${params.DEPLOY_TARGET}"
            echo "Backend : ${params.BACKEND_DIR} (Service: ${params.SERVICE_NAME}, Port: ${params.BACKEND_PORT})"
            echo "Frontend: ${params.FRONTEND_DIR}"
            echo "Logs    : ${params.BACKEND_DIR}\\logs\\"
            echo "=================================================================="
        }
        failure {
            echo "=================================================================="
            echo "DEPLOY FAILED — Build #${env.BUILD_NUMBER}"
            echo "Kiem tra log Backend tai: ${params.BACKEND_DIR}\\logs\\"
            echo "=================================================================="
        }
    }
}
