import java.util.Properties

plugins { id("com.android.application") }

val chave = Properties().apply { val f = file(System.getProperty("user.home") + "/keystores/wizard-keystore.properties"); if (f.exists()) f.inputStream().use { load(it) } }

android {
    namespace = "com.miguel.wizard"
    compileSdk = 36
    defaultConfig {
        applicationId = "com.miguel.wizard"
        minSdk = 26
        targetSdk = 36
        versionCode = 52
        versionName = "0.15.14"
    }
    // o jogo inteiro mora em ../jogo e entra no app como está
    sourceSets["main"].assets.srcDirs("../../jogo")
    signingConfigs { if (chave.isNotEmpty()) create("release") { storeFile = file(chave.getProperty("storeFile")); storePassword = chave.getProperty("storePassword"); keyAlias = chave.getProperty("keyAlias"); keyPassword = chave.getProperty("keyPassword") } }
    buildTypes { release { isMinifyEnabled = false; signingConfig = signingConfigs.findByName("release") } }
    compileOptions { sourceCompatibility = JavaVersion.VERSION_17; targetCompatibility = JavaVersion.VERSION_17 }
    testOptions { unitTests.isIncludeAndroidResources = true }
}

dependencies { testImplementation("junit:junit:4.13.2"); testImplementation("org.robolectric:robolectric:4.16.1") }
