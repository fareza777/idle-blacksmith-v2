using System;
using System.Collections.Generic;
using System.IO;
using System.Reflection;
using ForgeEmpire.Tests;
using UnityEditor;
using UnityEditor.Android;
using UnityEditor.Build;
using UnityEditor.Build.Reporting;
using UnityEditor.SceneManagement;
using UnityEngine;
using UnityEngine.Rendering;

namespace ForgeEmpire.Editor
{
    public static class ForgeBuild
    {
        const string ScenePath="Assets/ForgeEmpire/Workshop.unity";
        const string AdMobAndroidAppId="ca-app-pub-6279186647593327~2838997814";
        const string AdsSettingsPath="Assets/GoogleMobileAds/Resources/GoogleMobileAdsSettings.asset";
        static string Root { get { return Path.GetFullPath(Path.Combine(Application.dataPath,"../..")); } }

        // Writes the real AdMob app ID into the plugin settings that feed the generated Android manifest.
        public static void ConfigureAds()
        {
            var settings=AssetDatabase.LoadAssetAtPath<ScriptableObject>(AdsSettingsPath);
            if(settings==null)
            {
                var type=Type.GetType("GoogleMobileAds.Editor.GoogleMobileAdsSettings, GoogleMobileAds.Editor");
                if(type==null)throw new Exception("Google Mobile Ads plugin is not imported");
                type.GetMethod("LoadInstance",BindingFlags.NonPublic|BindingFlags.Static).Invoke(null,null);
                settings=AssetDatabase.LoadAssetAtPath<ScriptableObject>(AdsSettingsPath);
            }
            var serialized=new SerializedObject(settings);
            serialized.FindProperty("adMobAndroidAppId").stringValue=AdMobAndroidAppId;
            serialized.FindProperty("enableExternalDependencyManager").boolValue=true;
            serialized.FindProperty("edmPackageDetected").boolValue=true;
            serialized.FindProperty("addedEdmVersion").stringValue="2.1.0";
            serialized.ApplyModifiedPropertiesWithoutUndo();
            EditorUtility.SetDirty(settings);AssetDatabase.SaveAssets();
            Debug.Log("FORGE_ADS_CONFIGURED "+AdMobAndroidAppId);
        }

        // QA entry points keep the local test identity; the store profile is release-clean (no FORGE_QA, no QA components).
        sealed class Profile
        {
            public bool Release;
            public string ProductName,Version;
            public int VersionCode;
        }
        static readonly Profile QaProfile=new Profile{Release=false,ProductName="Idle Blacksmith - Forge Empire",Version="0.8.0",VersionCode=8};
        // Unity has one Android label (the product name), so the short brand is used; the Play listing title is set in Play Console.
        static readonly Profile StoreProfile=new Profile{Release=true,ProductName="Anvilora",Version="1.0.0",VersionCode=1};

        static void SetQaDefine(NamedBuildTarget target,bool enabled)
        {
            var symbols=new List<string>(PlayerSettings.GetScriptingDefineSymbols(target).Split(new[]{';'},StringSplitOptions.RemoveEmptyEntries));
            bool present=symbols.Contains("FORGE_QA");
            if(present==enabled)return;
            if(enabled)symbols.Add("FORGE_QA");else symbols.Remove("FORGE_QA");
            PlayerSettings.SetScriptingDefineSymbols(target,string.Join(";",symbols.ToArray()));
        }

        static void Setup(){Setup(QaProfile);}

        static void Setup(Profile profile)
        {
            if(!profile.Release)SetQaDefine(NamedBuildTarget.Standalone,true);
            SetQaDefine(NamedBuildTarget.Android,!profile.Release);
            PlayerSettings.companyName="EmberOakGames";
            PlayerSettings.productName=profile.ProductName;
            PlayerSettings.bundleVersion=profile.Version;
            PlayerSettings.SetApplicationIdentifier(NamedBuildTarget.Android,"com.emberoak.forgeempire");
            PlayerSettings.SetApplicationIdentifier(NamedBuildTarget.Standalone,"com.emberoak.forgeempire");
            PlayerSettings.defaultInterfaceOrientation=UIOrientation.Portrait;
            PlayerSettings.allowedAutorotateToPortrait=true;
            PlayerSettings.allowedAutorotateToPortraitUpsideDown=false;
            PlayerSettings.allowedAutorotateToLandscapeLeft=false;
            PlayerSettings.allowedAutorotateToLandscapeRight=false;
            PlayerSettings.defaultScreenWidth=540;PlayerSettings.defaultScreenHeight=1080;
            PlayerSettings.fullScreenMode=FullScreenMode.Windowed;
            PlayerSettings.runInBackground=true;
            PlayerSettings.colorSpace=ColorSpace.Gamma;
            PlayerSettings.SplashScreen.show=false;
            PlayerSettings.Android.minSdkVersion=(AndroidSdkVersions)26;
            PlayerSettings.Android.targetSdkVersion=(AndroidSdkVersions)36;
            PlayerSettings.Android.targetArchitectures=AndroidArchitecture.ARM64;
            PlayerSettings.Android.bundleVersionCode=profile.VersionCode;
            PlayerSettings.Android.minifyRelease=profile.Release;PlayerSettings.Android.minifyDebug=false;
            PlayerSettings.Android.renderOutsideSafeArea=true;
            // Legacy input receives Back as Escape, not through predictive-back callbacks.
            PlayerSettings.Android.predictiveBackSupport=false;
            PlayerSettings.SetScriptingBackend(NamedBuildTarget.Standalone,ScriptingImplementation.Mono2x);
            PlayerSettings.SetScriptingBackend(NamedBuildTarget.Android,ScriptingImplementation.IL2CPP);
            PlayerSettings.SetManagedStrippingLevel(NamedBuildTarget.Android,ManagedStrippingLevel.Low);
            PlayerSettings.SetUseDefaultGraphicsAPIs(BuildTarget.Android,false);
            PlayerSettings.SetGraphicsAPIs(BuildTarget.Android,new[]{GraphicsDeviceType.OpenGLES3});
            foreach(string guid in AssetDatabase.FindAssets("t:Texture2D",new[]{"Assets/Resources/Art"})) {
                string path=AssetDatabase.GUIDToAssetPath(guid);
                var importer=(TextureImporter)AssetImporter.GetAtPath(path);
                importer.textureType=TextureImporterType.Default;importer.filterMode=path.Contains("/HandDrawn/")?FilterMode.Bilinear:FilterMode.Point;importer.mipmapEnabled=false;
                importer.wrapMode=TextureWrapMode.Clamp;importer.alphaIsTransparency=true;importer.npotScale=TextureImporterNPOTScale.None;
                importer.textureCompression=TextureImporterCompression.Uncompressed;importer.maxTextureSize=4096;importer.isReadable=false;
                if(path.Contains("/HandDrawn/"))
                {
                    var mobile=importer.GetPlatformTextureSettings("Android");mobile.name="Android";mobile.overridden=true;
                    mobile.maxTextureSize=2048;mobile.format=TextureImporterFormat.ETC2_RGBA8;
                    mobile.textureCompression=TextureImporterCompression.CompressedHQ;mobile.compressionQuality=80;
                    importer.SetPlatformTextureSettings(mobile);
                }
                importer.SaveAndReimport();
            }
            foreach(string guid in AssetDatabase.FindAssets("t:AudioClip",new[]{"Assets/Resources/Audio"})) {
                string path=AssetDatabase.GUIDToAssetPath(guid);var importer=(AudioImporter)AssetImporter.GetAtPath(path);
                importer.forceToMono=true;var settings=importer.defaultSampleSettings;
                settings.loadType=path.EndsWith("workshop.wav")||path.Contains("/Chronicles/region-")||path.Contains("/Chronicles/ambience-")||path.Contains("/Chronicles/boss-")?AudioClipLoadType.CompressedInMemory:AudioClipLoadType.DecompressOnLoad;
                settings.compressionFormat=AudioCompressionFormat.Vorbis;settings.quality=.65f;
                importer.defaultSampleSettings=settings;importer.SaveAndReimport();
            }
            var scene=EditorSceneManager.NewScene(NewSceneSetup.EmptyScene,NewSceneMode.Single);
            var camera=new GameObject("Camera").AddComponent<Camera>();camera.clearFlags=CameraClearFlags.SolidColor;camera.backgroundColor=ForgeUI.Background;camera.orthographic=true;camera.transform.position=new Vector3(0,0,-10);
            camera.gameObject.AddComponent<AudioListener>();
            var app=new GameObject("ForgeEmpire");app.AddComponent<WorkshopApp>();
            if(!profile.Release){app.AddComponent<WorkshopSmoke>();app.AddComponent<MobileFrameProbe>();app.AddComponent<RedesignSmoke>();app.AddComponent<HandDrawnMotionCapture>();app.AddComponent<ProgressionSmoke>();app.AddComponent<IllustratedWorldSmoke>();app.AddComponent<ChroniclesSmoke>();}
            EditorSceneManager.SaveScene(scene,ScenePath);
            EditorBuildSettings.scenes=new[]{new EditorBuildSettingsScene(ScenePath,true)};
            AssetDatabase.SaveAssets();
            Verify();
        }

        public static void Verify()
        {
            int checks=0;
            foreach(string name in new[]{"workshop","blacksmith","miner","merchant","fire","icons","improvements","smoke","sparks","customer","worldmap","battlefields","heroes","enemies","equipment","townlife","villagers"}) {
                var texture=Resources.Load<Texture2D>("Art/"+name);
                Require(texture!=null,"Missing texture "+name);Require(texture.filterMode==FilterMode.Point,"Blurred texture "+name);checks+=2;
            }
            foreach(string name in new[]{"mine","smelt","forge","coin","click","workshop"}){Require(Resources.Load<AudioClip>("Audio/"+name)!=null,"Missing audio "+name);checks++;}
            foreach(string name in new[]{"workshop","workers","walkers","heroes","props","idles","equipment","enemies","guardians","worldmap","emberwood","marsh","frostpeak","caldera","starfall"}){
                var texture=Resources.Load<Texture2D>("Art/HandDrawn/"+name);
                Require(texture&&texture.filterMode==FilterMode.Bilinear,"Missing hand-drawn art "+name);checks++;
            }
            foreach(string name in new[]{"hero-rowan","hero-lyra","hero-kael","hero-mira","hero-toren","hero-edda","enemy-0","enemy-1","enemy-2","enemy-3","enemy-4","enemy-5","gear-0","gear-1","gear-2","gear-3","gear-4","boss-0","boss-1","boss-2","worldmap-chronicles","dawnforge","forge-closeup","people","landmarks"})
            {Require(Resources.Load<Texture2D>("Art/HandDrawn/"+name),"Missing Chronicles painting "+name);checks++;}
            foreach(string prefix in new[]{"region-","ambience-","boss-"})for(int i=0;i<6;i++)
            {Require(Resources.Load<AudioClip>("Audio/Chronicles/"+prefix+i),"Missing Chronicles audio "+prefix+i);checks++;}
            foreach(string hero in ChronicleWardrobe.Heroes)foreach(string family in ChronicleWardrobe.Families)
            {
                string name="worn-"+hero+"-"+family;
                Require(Resources.Load<Texture2D>("Art/HandDrawn/"+name),"Missing worn outfit "+name);
                var layout=Resources.Load<TextAsset>("Art/HandDrawn/"+name+"-layout");
                Require(layout&&JsonUtility.FromJson<HandDrawnArt.Layout>(layout.text).frames.Length==20,"Missing worn poses "+name);checks+=2;
            }
            foreach(string name in new[]{"workpieces-metal","workpieces-fine","forge-fx","held-weapons"})
            {
                Require(Resources.Load<Texture2D>("Art/HandDrawn/"+name),"Missing Living Forge art "+name);
                var layout=Resources.Load<TextAsset>("Art/HandDrawn/"+name+"-layout");int expected=name=="forge-fx"?12:name=="held-weapons"?8:20;
                Require(layout&&JsonUtility.FromJson<HandDrawnArt.Layout>(layout.text).frames.Length==expected,"Missing Living Forge stages "+name);checks+=2;
            }
            for(int region=0;region<6;region++)for(int pair=0;pair<4;pair++)
            {
                string name="foes-"+region+"-"+pair;Require(Resources.Load<Texture2D>("Art/HandDrawn/"+name),"Missing detailed creature "+name);
                var layout=Resources.Load<TextAsset>("Art/HandDrawn/"+name+"-layout");
                Require(layout&&JsonUtility.FromJson<HandDrawnArt.Layout>(layout.text).frames.Length==12,"Missing creature action poses "+name);checks+=2;
            }
            var grips=Resources.Load<TextAsset>("Art/HandDrawn/painted-grips");
            Require(grips&&JsonUtility.FromJson<ChronicleActor.GripAtlas>(grips.text).sheets.Length==24,"Missing measured hand attachments");checks++;
            var artisan=new WorkshopSimulation(new WorkshopState{Ingots=10,ChroniclesEnabled=true});Require(artisan.BeginMasterwork(0,0)&&artisan.StrikeMasterwork(1),"Artisan setup failed");
            var artisanReload=new WorkshopSimulation(JsonUtility.FromJson<WorkshopState>(JsonUtility.ToJson(artisan.State)));
            artisanReload.Advance(100);Require(artisanReload.MasterworkActive&&artisanReload.State.TotalCrafted==0&&artisanReload.State.Artisan.Project.Stage==ArtisanStage.Shape,"Unity save lost paid artisan stage");checks++;
            var legacyBattle=new WorkshopSimulation(new WorkshopState{Ingots=2});legacyBattle.TryStart(Station.Forge);legacyBattle.Advance(4.5);legacyBattle.TryEquip(0);Require(legacyBattle.StartExpedition(0,0),"Legacy battle setup failed");
            var legacyRaw=JsonUtility.FromJson<WorkshopState>(JsonUtility.ToJson(legacyBattle.State));
            bool emptyRecord=legacyRaw.Saga!=null&&legacyRaw.Saga.Run!=null;
            var legacyReload=new WorkshopSimulation(legacyRaw);Require(legacyReload.State.Campaign.Battle.Active&&!legacyReload.SagaInProgress,"Unity empty saga record erased an active legacy expedition");checks++;
            Debug.Log("CHRONICLES_LEGACY_SAVE_PASS: empty nested Saga.Run="+emptyRecord);
            var state=new WorkshopState();var sim=new WorkshopSimulation(state);
            sim.TryStart(Station.Mine);sim.Advance(.5);
            string json=JsonUtility.ToJson(state);var restored=JsonUtility.FromJson<WorkshopState>(json);
            Require(restored.Running[0]&&Math.Abs(restored.Progress[0]-state.Progress[0])<1e-7,"Unity save lost active cycle");checks++;
            string testPath=Path.Combine(Root,"QA","save-roundtrip.json");
            WorkshopSave.Write(testPath,state);state.Gold=73;WorkshopSave.Write(testPath,state);
            Require(WorkshopSave.Load(testPath,out bool recovered).Gold==73&&!recovered,"Save roundtrip failed");checks++;
            File.WriteAllText(testPath,"broken");
            Require(WorkshopSave.Load(testPath,out recovered).Gold==40&&recovered,"Backup recovery failed");checks++;
            File.WriteAllText(Path.Combine(Root,"QA","unity-verification.json"),"{\"passed\":true,\"checks\":"+checks+"}");
            Debug.Log("FORGE_VERIFY_PASS: "+checks+" asset and Unity save checks.");
        }

        static void Require(bool condition,string message) { if(!condition)throw new Exception(message); }
        public static void Desktop()
        {
            Setup();
            Build(BuildTarget.StandaloneWindows64,Path.Combine(Root,"Builds","Windows","ForgeEmpire.exe"));
        }
        public static void Android()
        {
            Setup();EditorUserBuildSettings.buildAppBundle=false;
            Build(BuildTarget.Android,Path.Combine(Root,"Builds","Android","ForgeEmpire.apk"));
        }
        // Play Store upload bundle. Signing secrets come from the environment only (see tools/build-android-release.ps1).
        public static void AndroidRelease()
        {
            string keystore=Environment.GetEnvironmentVariable("ANVILORA_KEYSTORE_PATH"),alias=Environment.GetEnvironmentVariable("ANVILORA_KEY_ALIAS");
            string storePassword=Environment.GetEnvironmentVariable("ANVILORA_KEYSTORE_PASSWORD"),keyPassword=Environment.GetEnvironmentVariable("ANVILORA_KEY_PASSWORD");
            if(string.IsNullOrEmpty(keystore)||!File.Exists(keystore))throw new Exception("ANVILORA_KEYSTORE_PATH must point to the upload keystore");
            if(string.IsNullOrEmpty(alias)||string.IsNullOrEmpty(storePassword)||string.IsNullOrEmpty(keyPassword))throw new Exception("ANVILORA_KEY_ALIAS, ANVILORA_KEYSTORE_PASSWORD and ANVILORA_KEY_PASSWORD are required");
            Setup(StoreProfile);ConfigureAds();ConfigureAndroidIcons();ConfigureProguard();
            try
            {
                EditorUserBuildSettings.buildAppBundle=true;EditorUserBuildSettings.development=false;
                EditorUserBuildSettings.androidCreateSymbols=AndroidCreateSymbols.Public;
                PlayerSettings.Android.useCustomKeystore=true;PlayerSettings.Android.keystoreName=keystore;PlayerSettings.Android.keyaliasName=alias;
                PlayerSettings.Android.keystorePass=storePassword;PlayerSettings.Android.keyaliasPass=keyPassword;
                string file="Anvilora-"+PlayerSettings.bundleVersion+"-"+PlayerSettings.Android.bundleVersionCode+".aab";
                Build(BuildTarget.Android,Path.Combine(Root,"Builds","Android",file));
            }
            finally
            {
                // Keep the signing identity out of ProjectSettings.asset.
                PlayerSettings.Android.useCustomKeystore=false;PlayerSettings.Android.keystoreName="";PlayerSettings.Android.keyaliasName="";
                PlayerSettings.Android.keystorePass="";PlayerSettings.Android.keyaliasPass="";
                AssetDatabase.SaveAssets();
            }
        }

        // Turns on "Custom Proguard File" (Assets/Plugins/Android/proguard-user.txt) so R8 minification builds with the ad plugin.
        static void ConfigureProguard()
        {
            if(!File.Exists(Path.Combine(Application.dataPath,"Plugins/Android/proguard-user.txt")))throw new Exception("Missing Assets/Plugins/Android/proguard-user.txt");
            var settings=new SerializedObject(AssetDatabase.LoadAllAssetsAtPath("ProjectSettings/ProjectSettings.asset")[0]);
            settings.FindProperty("useCustomProguardFile").boolValue=true;
            settings.ApplyModifiedPropertiesWithoutUndo();
            AssetDatabase.SaveAssets();
        }

        // Adaptive (background + foreground), round and legacy launcher icons generated from StoreAssets/app_icon_1024.png.
        public static void ConfigureAndroidIcons()
        {
            const string folder="Assets/ForgeEmpire/AppIcon/";
            Texture2D Load(string name)
            {
                string path=folder+name;
                var importer=(TextureImporter)AssetImporter.GetAtPath(path);
                if(importer==null)throw new Exception("Missing launcher icon "+path);
                importer.textureType=TextureImporterType.Default;importer.alphaIsTransparency=true;importer.mipmapEnabled=false;
                importer.npotScale=TextureImporterNPOTScale.None;importer.textureCompression=TextureImporterCompression.Uncompressed;importer.isReadable=false;
                importer.SaveAndReimport();
                return AssetDatabase.LoadAssetAtPath<Texture2D>(path);
            }
            var background=Load("icon-adaptive-background.png");var foreground=Load("icon-adaptive-foreground.png");
            var legacy=Load("icon-legacy.png");var round=Load("icon-round.png");
            var adaptive=PlayerSettings.GetPlatformIcons(NamedBuildTarget.Android,AndroidPlatformIconKind.Adaptive);
            foreach(var icon in adaptive){icon.SetTexture(background,0);icon.SetTexture(foreground,1);}
            PlayerSettings.SetPlatformIcons(NamedBuildTarget.Android,AndroidPlatformIconKind.Adaptive,adaptive);
            var rounds=PlayerSettings.GetPlatformIcons(NamedBuildTarget.Android,AndroidPlatformIconKind.Round);
            foreach(var icon in rounds)icon.SetTexture(round,0);
            PlayerSettings.SetPlatformIcons(NamedBuildTarget.Android,AndroidPlatformIconKind.Round,rounds);
            var legacies=PlayerSettings.GetPlatformIcons(NamedBuildTarget.Android,AndroidPlatformIconKind.Legacy);
            foreach(var icon in legacies)icon.SetTexture(legacy,0);
            PlayerSettings.SetPlatformIcons(NamedBuildTarget.Android,AndroidPlatformIconKind.Legacy,legacies);
            AssetDatabase.SaveAssets();
            Debug.Log("FORGE_ICONS_CONFIGURED adaptive="+adaptive.Length+" round="+rounds.Length+" legacy="+legacies.Length);
        }

        public static void Delivery()
        {
            Desktop();Android();
        }
        static void Build(BuildTarget target,string path)
        {
            Directory.CreateDirectory(Path.GetDirectoryName(path));
            var report=BuildPipeline.BuildPlayer(new BuildPlayerOptions { scenes=new[]{ScenePath},locationPathName=path,target=target,options=BuildOptions.None });
            if(report.summary.result!=BuildResult.Succeeded)throw new Exception("Build failed: "+report.summary.result);
            Debug.Log("FORGE_BUILD_SUCCESS "+path+" "+report.summary.totalSize+" bytes");
        }
    }
}
