# 总览

> **预先声明**：
>
> 1.本程序与文档使用简体中文，LLM负责审查，未参与任何文档核心部分编写。
>
> 2.**本文档是一个复杂的总览文档，并不适合快速上手。请酌情阅读，并合理使用LLM辅助阅读。**
>
> 2.**如遇部分文件模式模糊，就去看对应模块的目录，在那里一定有示例文件。模糊是减少文档字数的故意为之。示例文件就是最好的模板，直接复制修改就是你的东西。**
>
> 3.**本文列举的文件源码可能经过部分修改，但我们保证它仍具有参考价值。**在文件大变动以至于文档出现误导性的时候，我们会更新文档中的源代码，请放心。
>
> 4.对于AI编写文档，我的态度是：*AI可以辅助阅读，但绝对不能参与核心编写*
>
> 任何项目都可以使用LLM扫描代码库并生成文档，但一份精心手写的文档是态度的象征，也是给LLM最好的二次提示——它会明白什么是重要的，什么是能操作的，什么是内部的。
>
> 毕竟，我们无法相信一个连文档都要LLM帮忙写的项目是可靠的。



## 简介

本程序严格意义上并不是一个完整可用的程序，它只是一个**辅助快速桌面端开发的UI框架**，提供通用的架构，流畅灵活的动画，还有一定程度的可扩展性和自动化能力。它本身是自己使用的小框架，因其具备一定程度上的可扩展和泛用性，故选择开源。如果它符合您的小项目要求，您可以随意使用。**它基于`MIT`协议开源。**

它的页面布局设计灵感来自[Plain Craft Launcher 2](https://github.com/Meloong-Git/PCL)，但本框架未使用其**任何代码**。

它提供的方便开发的特性包括但不限于：

- 动画：提供全自动动画，开发者只需要编写普通的页面和组件，框架就会自动为子元素应用框架
- 路由：提供一个简易的路由系统。它允许开发者通过约定的模式声明一个页面，然后程序会自动将它纳入路由系统中，可以进行方便的跳转，并且提供一致可控的各组件行为，还有一个有时有用的返回按钮
- 配置：提供三层配置结构，允许灵活改变程序配置，并可以通过配置自动生成设置页面，极大简化了程序开发流程。并且配置细致，最大程度给予用户自由
- 双色：提供亮色暗色两种模式，方便夜间用户自由使用切换。对于没有默认设置的用户，框架会自动读取OS的颜色信息
- 扩展：允许加载外部页面，为插件系统提供了可能性。外部页面会被注入api，能调用程序的内部功能
- 稳健：防白闪（Webview渲染完毕前窗口出现导致的闪烁）
- 主题：有许多第三方DaisyUI主题，基于更大的可扩展性。



## 使用

下面是对使用的简单说明，您可以在`initial`目录下找到项目部分功能（包括`Configuration`（配置）和`Page`（路由））的最初构想，这里有部分实现细节，虽然其可能和现在程序的内部实现不符。

**强烈建议您在遇到程序内部实现细节不理解的时候询问LLM Agent，这比文档更靠谱——我没有精力边修改实现边修改文档**

> 文档是最初的构想，但构想难免遇到困难，而修改Bug才是日常的样子。



### 快速开始

首先请把`.exampleApp`目录复制到`/src-tauri/target/debug`下，否则您可能遇到`home`页面的外部页面示例无法加载的情况。

然后，在项目根目录（`src`的上级目录）执行：

```bash
// 运行调试
npm run tauri dev

// 运行构建
npm run tauri build
```



程序跑起来，您可以开始阅读文档，并同时探索修改项目了。

正如`预先声明`所说，您只需要简单阅读项目src下的pages目录，复制已有的home和settings，就可以得到您自己的页面了。

您也可以在这些页面中学习到关于配置的一切。不需要文档，只需要复制粘贴。

继续看意味着您希望对项目有全面初步的了解，建立在 *使用者* 视角而不是设计者视角上。

如果您希望建立全面的初步了解，请继续阅读。



请记住，下文中：

**`@`指的是前端根目录，也就是项目目录下的`src`目录**

**`@`指的是前端根目录，也就是项目目录下的`src`目录**

**`@`指的是前端根目录，也就是项目目录下的`src`目录**





### 程序前端目录结构

由于本程序基本不涉及后端，所以我们简单了解一下前端目录结构：

- `@/component`：存储自定义组件
- `@/config`：程序配置系统所在地，存储配置和操作配置的工具
- `@/layout`：用于布局的大组件，比如`Header`
- `@/pages`：程序路由系统所在地，存储页面的所有信息和操作页面路由的工具
- `@/tests`：由LLM编写的测试模块在这里
- `@/themes`：存储许多CSS，它们都是DaisyUI的自定义主题。
- `@/App.tsx`：主程序前端
- `@/context.tsx`：存储contexts的文件，内部使用，实际开发过程中可忽略。`Body`部分的容器定义在其中，可以修改相关样式。
- `@/index.css`：核心CSS文件，导入TailwindCSS和DaisyUI并完成部分配置。



### 配置

在`initial/Configuration`中我们谈到，程序的配置系统分为三级结构：内部配置，(默认+用户)应用配置。

其中，内部配置简称`IC`（InternalConfiguration），应用配置简称`AC`（ApplicationConfiguration），内部细分为`ADC`和`AUC`（D：Default, U：User）



**在您想清楚您在做什么之前，我们绝不建议您删除config下的任何文件，或修改现有配置项字段的名称（值可以改）**



#### IC

`IC`存储在`@/config/internal.tsx`，它由Vite在构建阶段将多个模块（module）聚合而来，每个模块都是`@/config/internal/*.tsx`，那个`*`就是模块名。



**IC的聚合构建支持HMR（保存后程序立刻加载变动）**

但需要注意：开发时的配置相关HMR在某些情况可能导致前端的崩溃，直接`F5`或者右键刷新就可以解决问题。**您不需要重新`npm run tauri dev`**，那太慢了



一个模块大概长这样：

```typescript
const config = {
    appName: "exampleApp",
    displayName: "Example App",
    copyRightText: <>&copy; {new Date().getFullYear()} LightCloud All Rights Reserved.</>
};
export default config;
```

> 关于为什么使用tsx，请看initial/Configuration.md文档



由于`IC`是程序内置的，唯一的，只读的，决定性的配置，因此我们提供了一个函数而不是类（类可以处理多配置）来读取IC。

这是一个同步函数。它的定义如下

```typescript
//定义在 @/pages/lib.tsx 内
function getInternalConfig(key: string): any {
    const parts = key.split('.');
    let current: any = IC;
    for (const part of parts) {
        if (current === undefined || current === null) { return undefined; }
        current = current[part];
    }
    return current;
}
```

其中key的格式一定是`module.key`。在这里，**嵌套是间接允许的**，您可以把某个key的value设置成对象，但您get的参数只能是`module.key`，绝不允许`module.key.key2.key3`。

间接允许的意思是，您get到对象以后，可以再使用其内部的key.
从get函数的设计层面，您可以理解为不允许。



譬如说，您希望读取`@/config/initial/basics.tsx`里面的`appName`项，您可以：

```typescript
getInternalConfig("basics.appName");
```



#### AC

`ADC`存储在`@/config/app.json`，它由Vite在构建阶段将多个模块（module）聚合而来，每个模块都是`@/config/app/*.json`，那个`*`就是模块名。
`ADC`是应用程序配置`AC`的Default（默认）选项，它提供了一个样板，用户设置可以覆盖掉它。



**和IC一样，根据Vite配置，ADC也支持HMR**

再次强调，您需要注意：开发时的配置相关HMR在某些情况可能导致前端的崩溃，直接`F5`或者右键刷新就可以解决问题。**您不需要重新`npm run tauri dev`**，那太慢了。



一个ADC模块的内容大概如下所示，下面展示的是`basics.json`的内容

```json
{
    "displayName": "基础设置",
    "description": "应用程序的基础设置项集合",
    "config": {
        "displayAppName": {
            "display": "应用名称",
            "description": "自定义应用名称",
            "value": "示例程序"
        },
        "displayFooter": {
            "display": "自定义页脚",
            "description": "自定义页脚信息，在屏幕右下角展示（次于版权信息）",
            "value": "Happy Everyday"
        },
        "askSureToClose": {
            "display": "关闭时询问",
            "description": "在点击关闭按钮的时候，询问是否关闭程序",
            "value": false
        },
        "askSureToRefresh": {
            "display": "刷新时询问",
            "description": "在点击刷新按钮的时候，询问是否刷新页面",
            "value": true
        }
    }
}
```

其中的`displayName`是模块在设置中所拥有的显示名称，`description`则是描述。`config`中的两个类似参数同理。

在模块的**总description**中，如果您写`(dev)`，框架会自动完成`(dev)`->`调试专用（红色徽标）`的替换。并且，带有dev的模块会被设置放到最后单独一栏显示。同理，如果出现url，正则会直接匹配，替换成可点击的链接。您可以在`theme`的配置里看到这些的应用。`\n`会导致前端的换行行为。



> **关于字段禁用**
>
> 您也可以控制配置项的禁用：把`disabled`字段设置为true即可。
>
> - 模块级：和模块的`displayName`同级，设置为`true`（bool）即可。效果是Settings页面隐藏这个页面。
> - 字段级：和字段的`display`同级，设置为`true`（bool）即可。效果是那几个字段无法被修改。

> **关于刷新行为**
>
> 每一个**模块**的设置都可以人工设定刷新行为
>
> 由模块级别的`reload`和`changePage`参数（均为bool）决定。它们和模块的`displayName`同级，控制着保存以后的程序（类）刷新行为，并改变着保存按钮的文案：
>
> - `reload`：彻底执行浏览器级别刷新。比`changePage`权重高，其为`true`时会无视`changePage`。
> - `changePage`：回到主页，刷新state状态。
>
> 此二者可以都是`false`。



由于可能有多配置的需求，我们提供`AC`类来实现操作。其定义如下

```typescript
//定义在 @/config/lib.tsx 内
class AC {
    private static _cache: Map<string, Record<string, any>> = new Map();
    private aucPath: string;

    constructor(aucPath?: string) {
        this.aucPath = aucPath ?? DEFAULT_AUC_PATH;
    }

    static async init(aucPath?: string): Promise<void> {
        const path = aucPath ?? DEFAULT_AUC_PATH;
        try {
            const content = await readTextFile(path, { baseDir: BaseDirectory.Resource });
            AC._cache.set(path, JSON.parse(content));
        } catch { 
        
        }
    }


    getAllConfig(): Record<string, any> {
        const result: Record<string, any> = {};
        for (const [moduleName, moduleData] of Object.entries(ADC)) {
            const config = (moduleData as any).config;
            if (!config) continue;
            for (const key of Object.keys(config as Record<string, any>)) {
                result[`${moduleName}.${key}`] = this.get(`${moduleName}.${key}`);
            }
        }
        return result;
    }


    get(key: string): any {
        const [module, item] = key.split('.');
        if (!module || !item) { return undefined; }

        const adcEntry = (ADC as Record<string, any>)[module]?.config?.[item];
        const isDisabled = adcEntry?.disabled === true;

        if (!isDisabled || getInternalConfig('basics.allowDisabledSettingsOverride')) {
            const cached = AC._cache.get(this.aucPath);
            if (cached) {
                const aucValue = cached[module]?.config?.[item]?.value;
                if (aucValue !== undefined) { return aucValue; }
            }
        }

        return adcEntry?.value;
    }

    async set(key: string, value: any): Promise<boolean> {
        const [module, item] = key.split('.');
        if (!module || !item) { return false; }

        const adcEntry = (ADC as Record<string, any>)[module]?.config?.[item];
        if (adcEntry === undefined) { return false; }

        let auc: any = AC._cache.get(this.aucPath) ?? {};
        if (!auc[module]) { auc[module] = {}; }
        if (!auc[module].config) { auc[module].config = {}; }
        auc[module].config[item] = { value };

        AC._cache.set(this.aucPath, auc);

        const lastSep = this.aucPath.lastIndexOf('/');
        if (lastSep > 0) {
            try {
                await mkdir(this.aucPath.substring(0, lastSep), {
                    baseDir: BaseDirectory.Resource,
                    recursive: true,
                });
            } catch { 
            
            }
        }

        await writeTextFile(this.aucPath, JSON.stringify(auc, null, 2), {
            baseDir: BaseDirectory.Resource,
        });
        return true;
    }
}
```

使用方面，`AC`类实际就两个常用用法：

```typescript
//获取配置：同步函数
new AC().get("module.key");
//修改配置：异步函数
new AC().set("module.key", newValue);
```

您也可以复用同一个AC类实例：

```typescript
const ACI = new AC(); //I: Instance
ACI.get("module.key");
ACI.set("module.key", newValue);
```

**这里的key决不接受嵌套。原因是：get函数本身就没有实现嵌套读取，并且，嵌套会对设置页面的自动生成造成困扰——设置页面是双层的扁平动态生成结果，嵌套第三层会导致动态生成出现不可控的后果。**

> **补充：关于init和同步函数**
>
> 有一个有意思的事情：AUC存储在本地磁盘上，需要使用fs，这不可避免地导致了异步函数的出现。但是对于原版React的客户端组件，异步函数想要用在props里面，想要写在组件里面简直就是噩梦。
>
> 因此，我们提供了一个init函数，但这个不是给您使用的，而是让框架内部调用的。前端加载的时候会自动执行init，把所有配置读取出来，再提供同步的get函数给您使用，简化了开发流程。



AC get的实现逻辑是这样的：`先找AUC->找到了->就AUC->否则->ADC

用户配置的`AUC`存储在：`binaryCurrentDir/.{appName(in InternalConfiguration)}/config/config.json`

> **或许您能想到：在`disabled`启用时，万一用户手动修改配置文件绕过呢？**
>
> 为了解决这个问题，我们在IC中提供了配置项：`basics.allowDisabledSettingsOverride`。这是一个boolean，默认为`true`.
>
> 它的功能和名字一样，`true`的时候，用户的绕过会被无视。这些禁用字段在被`get`的时候会直接读取`ADC`，而不是`AUC->ADC`
>
> 如果您希望给用户留一些改进的余地，您可以选择设置为`false`



**我们强烈建议您考虑清楚：什么配置应该是内部的，什么配置应该是用户可改的，什么应该是可配置的，什么应该是静态的。**



### 路由

页面的路由切换或许很复杂，但您只需要掌握下面六个要点：

- 页面的组成部分
- 如何定义内部页面
- 如何定义外部页面
- 如何设置固定页面
- 如何切换页面
- 如何在外部页面调用程序内部功能



#### 页面的组成部分

> 这一部分从initial/Page.md复制而来，有少量修改

整个页面主要分三个板块：`Head`,  `SidePanel`,  `Body`

##### Head

`Head`是整个App的头部，也是Tauri的`data-tauri-drag-region`。其最右侧一定是两个按钮：最小化和关闭。左侧内容可以自定义。

左侧无非两种行为：

- Primary：默认的页面行为。展示标题，快捷按钮，还有操作按钮（最小化和关闭）
- Secondary：非默认的页面行为。展示返回按钮（返回上一个页面），页面标题，还有操作按钮（最小化和关闭）



##### SidePanel

`SidePanel`是程序的侧边栏，有三种行为

- hide：隐藏行为，在不需要Side的时候会执行。本质就是宽度为0. *在你不需要侧栏的时候使用*
- list：列表行为，接受列表然后渲染。渲染的列表本质就是一个导航栏。*在你需要一个快速导航作为侧栏的时候使用*
- custom：自定义行为，接受`Component`并且直接绘制。*在你需要一个自己写的，具有特定非纯导航功能的侧栏时使用*



##### Body

`Body`是程序的主要部分，展示主要内容。



#### 如何定义内部页面

页面存储在`@/pages`，文件夹定义如下：

- `@/pages/[pid:string]`存储一个页面，用`#`代表上述路径。其中pid是字符串。基于文件夹不能重名的原则，pid正好不能重复。
- `#/Definition.tsx`存储页面定义。其内容示例：

```typescript
//home的定义
import Body from "./Body";

const page = {
    title: "主页",
    panel: {
        mode: "hide",
        width: "w-0"
    },
    body: <Body></Body>
}
export default page;
```

我想，不需要注释也能让人一目了然。

我们建议在`Definition`的同目录下写`Body.tsx`和`Side.tsx`，这可以很大程度提高程序可维护性和一致性。

`Body`就是普通的TSX组件而已。



对于`panel`，有好几种模式。

- 在`hide`模式下，`width`也不需要传，默认为`w-0`，也不需要`content`参数。

- 在`custom`模式下，需要`content`参数。它接受一个TSX组件。
- 在`list`模式下，需要`content`参数，此时它不接受TSX组件，而是一个列表。例：

```typescript
import { LuLayoutGrid } from "react-icons/lu";

const list = {
    default: [
        {
            icon: <LuLayoutGrid />,
          	title: "更多",
            pid: "more"
        }
    ],
    custom: [
        {
            column: "关于",
            list: [
                {
                    icon: <></>,
                    title: "我",
                    pid: "about.me"
            	}
            ]
        }
    ]
}
export default list;
```

然后把`list`import进来，再传递给`content`就好。

> **温馨提示**
>
> 设置页面（`settings`）已经完成所有功能的编写，运行稳定。由于它的实现逻辑复杂，非必要不建议您亲手重构它，直接使用它就好。如果有轻微修改需要，请让您的LLM帮忙，这会省下您的许多时间，而不是浪费它们在小功能重构导致的不必要理解上。



##### 补充：如何设计一个合格的Body页面：卡片原则（涉及部分sidePanel）

由于框架的设计比较特别，我们提出`卡片原则`，辅助您获得最好的Body设计效果

1. 使用`<Card></Card>`：这个组件定义在`@/component`下面，直接包裹ReactNode即可使用。

2. 不要有外部容器：直接使用`<></>`包裹并列元素才能有阶梯动画。原理：Body为所有**直接**子元素应用阶梯动画，如果有父元素，就会导致只有父元素本身有动画。

3. 不要试图使用flex：无论是sidePanel还是Body，我们都不建议您做出以下行为：

   - 在custom的sidePanel里面用flex容器：会导致动画播放时元素乱飞
   - 修改Body的源代码，让Body成为flex：同样会导致动画乱飞。

   使用Body的flex无非是希望让元素有序排列。直接使用Card组件，默认的文档流就能够完成不错的排列效果。

4. 例外：外部页面随便设计，因为框架不会给它任何动画。



补充：我们同时提供了一个`<HCard></HCard>`组件，提供一个带有动画的、可展开可折叠的特殊卡片。它的定义如下：

```typescript
function HCard({ children, className, head, expand=true }: { children:string | ReactNode, className?:string, head?:string, expand?:boolean }){
    //...
}
```

唯一需要说明的是，`expand`控制是否默认展开面板。

`HCard`同样支持被动画速度参数控制。



#### 如何定义外部页面

外部页面存储在`binaryCurrentDir/.{appName(in InternalConfiguration)}/pages/[pid:string]/*`

其同样需要一个Definition，只不过这次是json。

```json
//Definition.json
{
    "title": "外部测试页",
    "panel": {
        "mode": "custom",
        "width": "w-40",
        "content": "./side.html",
        "panelScale": false
    },
    "body": "./body.html"
}


```

这些html会被Iframe进来。我们也提供了api得知程序是浅色模式还是暗色模式。

如果是list模式，您也可以传入类似上文格式的list json，在此不作赘述。

我们为您提供了两个示例页面，您可以在`/src-tauri/.exampleApp/pages`下面看到。记得把`.exampleApp`目录复制到`/src-tauri/target/debug`下，否则您可能遇到`home`页面的外部页面示例无法加载的情况。



#### 如何设置固定页面

固定页面就是固定在Header拥有快捷按钮的页面。比如主页，设置这些高频页面。

在`@/config/internal/router.tsx`中有这样的片段：

```typescript
fixedPagesNumber: 3, //Max: 4, otherwise the layout would crash.
    fixedPages: [{
        pid: "home",
        icon: <RiHome2Fill />,
        title: "主页"
    }, 
//...
```

我想应该可以一目了然。其中您应该注意到了`fixedPagesNumber`参数，它的目的是让Header的快捷按钮只显示`fixedPages`的前几个。本质是数组的`slice`。

#### 如何切换页面

我们提供了`changePage`函数。其实现太长，下面只放签名

```typescript
////定义在 @/pages/lib.tsx 内
export async function changePage(pid:string, changeSidePanel:boolean = true, changeHeader:boolean|string = true, currentPid?:string){ 
    //...
}
```

我想所有的参数都是一目了然的。

其中，日常使用只需要关心前三个参数。其实您甚至只需要传递第一个参数就好。不需要额外多说。

对于`currentPid`，它存在的意义在于——指导路由系统，告诉它上一页是谁，方便返回逻辑运作。

但其实路由系统已经实现了自动获取上一页的id，不需要手动传递。只有在特殊需求下才会传递这个参数干扰路由系统内部逻辑。

#### 如何在外部页面调用程序内部功能

我们给Iframe注入了一些函数，您可以直接调用。**直接调用，不需要额外import.**

注入部分如下：

```typescript
const INJECT = [
    '<style>html{scrollbar-width:none;-ms-overflow-style:none}html::-webkit-scrollbar{display:none}</style>',
    '<script>(function(){',
        'var d=window.parent.document.documentElement.getAttribute("data-theme");',
        'window.__api={',
            'isDark:d==="dim",',
            'navigate:function(p){window.parent.postMessage({src:"external-page",type:"navigate",pid:p},"*")},',
            'navigateBody:function(p){window.parent.postMessage({src:"external-page",type:"navigateBody",pid:p},"*")}',
        '}',
    '})()</script>',
].join('');
```

这些函数一目了然，不加额外解释。

使用的时候`__api.functionName(parameters)`就好。我们目前只提供了三个API：

| 名称           | 类型                    | 作用                                                      |
| -------------- | ----------------------- | --------------------------------------------------------- |
| `isDark`       | `boolean`               | 判断父窗口当前主题是否为暗色模式（`true`=暗，`false`=亮） |
| `navigate`     | `(pid: string) => void` | 跳转到指定页面（传页面ID，通知父窗口切换）                |
| `navigateBody` | `(pid: string) => void` | 跳转到主体内容区域（传内容ID，通知父窗口切换）            |

示例的test页面也有相关实现。



## 自定义主题

把您的主题CSS放在`@/themes`下就可以被Vite自动加载，不需要修改其他任何文件，包括`index.css`

现存的自定义主题有大概19个，其大致描述如下：

| 文件名            | 主题名      | 亮/暗 | 风格描述                                                     |
| ----------------- | ----------- | ----- | ------------------------------------------------------------ |
| `andromeda.css`   | andromeda   | 暗色  | 科技/赛博感，蓝色主色调 + 粉色辅色，深暗色背景               |
| `ayudark.css`     | ayudark     | 暗色  | 橙色主题暗色，蓝色强调，深海军蓝底色                         |
| `catppuccin.css`  | catppuccin  | 暗色  | Catppuccin Mocha 风格，柔和粉彩暖调暗色，淡紫色辅色          |
| `everforest.css`  | everforest  | 暗色  | 自然系大地色，柔和绿色 + 暗哑暖调中性色                      |
| `flexoki.css`     | flexoki     | 暗色  | 复古暖调自然色，暗哑大地色，带纹理（noise）质感              |
| `githubdark.css`  | githubdark  | 暗色  | GitHub 暗色主题，蓝色主色，清爽中性灰暗色                    |
| `githublight.css` | githublight | 亮色  | GitHub 亮色主题，蓝色主色，清爽浅灰白色背景                  |
| `gruvbox.css`     | gruvbox     | 暗色  | 经典复古暖调暗色，标志性 Gruvbox 配色，土橙 + 黄色           |
| `kanagawa.css`    | kanagawa    | 暗色  | 日式灵感，暗哑蓝紫调，柔和暖褐色（神奈川风格）               |
| `monokai.css`     | monokai     | 暗色  | 经典 Monokai，高饱和语法高亮色，灰色背景                     |
| `nightfox.css`    | nightfox    | 暗色  | 冷调暗色，蓝紫配色，带纹理质感                               |
| `nightowl.css`    | nightowl    | 暗色  | Night Owl（Sarah Drasner），深蓝暗色，鲜亮语法色             |
| `onedarkpro.css`  | onedarkpro  | 暗色  | One Dark Pro（Atom 风格），青蓝主色，暗哑灰色                |
| `rosepine.css`    | rosepine    | 暗色  | Rosé Pine，暖调玫瑰粉色调，柔和舒适暗色                      |
| `solarized.css`   | solarized   | 暗色  | Solarized Dark（Ethan Schoonover），经典蓝绿/鸭绿调          |
| `tokyonight.css`  | tokyonight  | 暗色  | Tokyo Night，蓝紫霓虹美学，深暗背景                          |
| `vscode.css`      | vscode      | 暗色  | VS Code 默认暗色主题风格，蓝色主色配合深灰底                 |
| `matsu.css`       | matsu       | 亮色  | 日式"松"主题，暖奶油米白调，Nunito 粗体字体，阴影描边替代边框，带纹理叠加 |
| `cuslight.css`    | cuslight    | 亮色  | 自定义亮色（winter 改），蓝白冷淡极简风                      |



程序的自定义主题（除了我们亲自做的）来自这些Github仓库，感谢TA们的贡献~

- [HMarzban/daisyui-matsu-theme](https://github.com/HMarzban/daisyui-matsu-theme)
- [dachinat/daisyui-themes](https://github.com/dachinat/daisyui-themes)



## 技术栈

下面是本程序所使用的部分技术栈描述：

- 应用端框架：[Tauri V2](https://v2.tauri.app/zh-cn/)

- 前端框架：[React](https://zh-hans.react.dev/)

- 构建工具：[Vite](https://cn.vite.dev/)

- 编程语言：前端：[TypeScript](https://www.typescriptlang.org/zh/)； 后端：[Rust](https://rust-lang.org/zh-CN/)

- CSS库：[TailwindCSS](https://tailwindcss.com/)

- UI框架：[DaisyUI](https://daisyui.com/?lang=zh_hans)

- Toast小组件：[Sonner](https://sonner.emilkowal.ski/)

- 图标库：[React Icons](https://react-icons.github.io/react-icons/)

- 动画库：[Motion](https://motion.dev/docs/react)

  

对于一些没有列出的常用库，一并表示感谢~



## 工具

下面是本程序开发过程中所使用的部分工具：

- 代码编辑器：[VSCode](https://code.visualstudio.com/)
- 文档编辑器：[Typora](https://typora.io/)（当阅读有格式问题时请考虑使用它）
- 版本控制器：[Git](https://git-scm.com/)
- AI编码工具：[KiloCode](https://marketplace.visualstudio.com/items?itemName=kilocode.Kilo-Code) 与 [ClaudeCode](https://claude.com/product/claude-code)，使用模型均为[DeepSeek V4](https://platform.deepseek.com)



对于一些没有列出的常用工具，一并表示感谢~



## 结语

虽然这只是一个自己使用的小框架，但如果正好符合您的需求，这份文档也许会给您详细的指引，虽然不太好读~

希望这个小框架可以帮助到您！祝您 **Happy Everyday~**