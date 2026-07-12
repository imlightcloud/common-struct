# 页面

## 综述

### 符号指代

`@` 指代前端项目根目录

## 页面板块

整个页面主要分三个板块：`Head`,  `Side`,  `Body`

### Head：头

`Head`是整个App的头部，也是Tauri的`data-tauri-drag-region`。其最右侧一定是两个按钮：最小化和关闭。左侧内容可以自定义。

左侧无非两种行为：

- Primary：默认的页面行为。展示标题，快捷按钮，还有操作按钮（最小化和关闭）
- Secondary：非默认的页面行为。展示返回按钮（返回上一个页面），页面标题，还有操作按钮（最小化和关闭）



### Side：侧栏

`Side`是程序的侧边栏，有三种行为

- hide：隐藏行为，在不需要Side的时候会执行
- list：列表行为，接受列表然后渲染
- custom：自定义行为，接受`Component`并且直接绘制



### Body：主要面板

`Body`是程序的主要部分，展示主要内容。



## 页面

页面存储在`@/pages`，文件夹定义如下：

- `@/pages/[pid:string]`存储一个页面，用`#`代表上述路径。其中pid是字符串。基于文件夹不能重名的原则，pid正好不能重复。
- `#/Definition.tsx`存储页面定义。其内容示例：

```tsx
//e.g. Definition.tsx
const page = {
    title: "主页",
    panel: {
        mode: "custom",
        content: <Side></Side>
    },
    body: <Body></Body>
}
export default page;
```

- `#/Side.tsx`负责Side内容，其有两种内容格式

```tsx
//e.g. Side.tsx when mode === "custom"
export default function Side() {
    return (
        <div>

        </div>
    );
}
```

```tsx
//e.g. Side.tsx when mode === "list"
const list = {
    default: [
        {
            //这是第一个default元素，会成为进入这个Page的第一个list选中项
            icon: <faHome />,
          	title: "Home",
            pid: "homePage"
        },
        {
            //...
        }
    ],
    custom: [
        {
            column: "DIY",
            list: [
                {
                    icon: <faCloth />,
                    title: "Theme",
                    pid: "diy.theme"
            	},
                {
                    //...
            	}
            ]
        },
        //...
    ]
}
export default list;
```



- `#/Body.tsx`符合Body内容

> 对于Definition中panel的content，如果mode是list就传list对象，如果是custom就传TSX，如果是hide就省略content字段



## SidePanel行为详述

### hide

`hide`模式本质上就是`w-0`



### list

`list`模式会自动完成元素渲染。元素过分多的时候会overflow，y-scroll通过CSS隐藏。



### custom

custom模式下会提前铺垫一个`p-5（暂定5）`作为内边距，具体的width由内容撑开。



## 固定页面

`固定页面`是在Head的Primary行为中可以通过快捷按钮跳转的页面

它的定义在：`getIC("router.fixedPages")`，返回值是一个数组：

```tsx
[
    {
        pid: "home",
        icon: <faHome />,
        title: "主页"
    },
    {
        //...
    },
]
```

建议不超过四个。

程序会自动完成处理，当当前页面是固定页面时，自动更新快捷按钮选中状态。



## 切换动画

```mermaid
gantt
    title 页面切换动画时序
    dateFormat  X
    axisFormat  %s

    section Head
    旧内容退出 : h_leave, 0, 300ms
    新内容进入 : h_enter, after h_leave, 300ms

    section SidePanel
    fadeOut + 宽度收缩 : a, 0, 400ms
    新内容入场 : c, after a, 400ms

    section Body
    fadeOut : b, 0, 200ms
    停留 : b_wait, after b, 200ms
    子元素入场 : d, after a, 500ms
```

**文本描述**：

1. Head依然是Primary 这个情况下Head只需要切换快捷按钮选中的事情，一个state就搞定了，不足为奇。

2. Head是Secondary 这个情况下动画是这样发生的 （动画库是motion） 

   h. 首先h的内容整体发生切换，从primary切换到secondary 切换动画是： 除了那个两个操作按钮的其他内容 x: 0-> -20 opacity: 1-> 0 新元素逆向出现

​	a. a和h同时发生 SidePanel的内容的opacity 1->0，完成后width开始收缩到对应宽度（问题来了，这个宽度是内容决定的） 

​	b. body的内容opacity 1->0 然后保持opacity:0，等待。a和b同时开始。b等待a结束。 

​	c.  c的顺序是a结束后才开始 内容开始出现。

​		如果内容是custom的组件，就spring scale 0.6->1 同时opacity: 0->1 二者时间一致。

​		如果内容是list 

​		内部渲染的时候list肯定变成了竖着的一条条html标签(flex-col) 

​		每一条标签从左到右出现 x: -20 -> 0 opacity: 0->1 两者时间一致。 

​	d. d和c同时开始 Body的每一个直接子元素( > * )逐个执行动画，一个执行完执行下一个 动画是： y: -5 -> 0 opacity: 0-> 1

### 具体实现

> 下面的mermaid是总体流程

```mermaid
sequenceDiagram
    participant User
    participant changePage
    participant Definition
    participant list_to_component(仅list模式)
    participant sidePanelContent state
    participant AnimatePresence
    participant layout动画
    participant onLayoutAnimationComplete
    participant bodyContent state
    participant queryAllElements
    participant useAnimate

    User->>changePage: changePage(pid)
    changePage->>changePage: 比较pid与currentPid
    alt pid相同
        changePage-->>User: return
    else pid不同
        changePage->>Definition: 读取Definition
        alt mode = list
            Definition->>list_to_component: list对象
            list_to_component-->>changePage: 生成带key的motion.div数组 (initial opacity:0)
        else mode = custom
            Definition-->>changePage: 直接使用panel.content组件
        else mode = hide
            Definition-->>changePage: side内容为null
        end
        changePage->>sidePanelContent state: 切换为新内容
        changePage->>useAnimate: Body容器opacity设为0
        sidePanelContent state->>AnimatePresence: 触发旧组件exit动画
        AnimatePresence-->>sidePanelContent state: exit结束，旧组件卸载
        sidePanelContent state->>layout动画: 新Side组件挂载(容器opacity:0)
        layout动画-->>layout动画: layout动画播放(宽度过渡)
        layout动画->>onLayoutAnimationComplete: layout完成
        onLayoutAnimationComplete->>bodyContent state: 切换为新body组件(容器仍opacity:0)
        onLayoutAnimationComplete->>queryAllElements: 找到body容器直接子元素,设置opacity:0
        onLayoutAnimationComplete->>useAnimate: body容器opacity设为1
        useAnimate-->>useAnimate: body容器淡入完成
        useAnimate->>queryAllElements: 获取body容器直接子元素
        queryAllElements->>useAnimate: 逐个播放子元素入场动画(opacity 0→1,带stagger)
        useAnimate-->>User: 页面切换完成
    end
```

> 下面的mermaid是普通graph，应该可以详细阐述

```mermaid
graph TD
    A[用户调用 changePage] --> B{pid是否等于currentPid}
    B -->|相等| C[直接返回]
    B -->|不相等| D[读取Definition]
    D --> E{检查panel模式}
    E -->|list| F[调用list_to_component生成列表]
    E -->|custom| G[直接使用组件]
    E -->|hide| H[设为null]
    F --> I[切换sidePanelContent]
    G --> I
    H --> I
    I --> J[隐藏Body]
    J --> K[AnimatePresence拦截旧Side]
    K --> L[旧Side退出动画]
    L --> M[旧Side卸载]
    M --> N[新Side挂载, 容器透明]
    N --> O[layout动画自动播放]
    O --> P[layout完成回调触发]
    P --> Q[切换Body内容]
    Q --> R[将所有子元素设为透明]
    R --> S[Body容器淡入]
    S --> T[等待waitTime]
    T --> U[逐个播放入场动画]
    U --> V[切换完成]
```





**表格形式**

| 步骤 | 触发条件                     | 操作                                                         | 说明                                |
| ---- | ---------------------------- | ------------------------------------------------------------ | ----------------------------------- |
| 0    | `changePage(pid)` 调用       | 比较 `pid` 与 `currentPid`，相同则直接 `return`              | 防重复导航                          |
| 1    | pid 不同，读取 Definition    | 检查 `panel.mode`                                            |                                     |
| 1a   | mode = `list`                | 调用 `list_to_component(list)`，生成带 key 的 motion.div 列表，每个 initial opacity:0，stagger 公式 = waitTime + key * factor | key 从 0 递增                       |
| 1b   | mode = `custom`              | 直接使用 `panel.content` 组件（不做动画包装）                | 开发者无需关心动画                  |
| 1c   | mode = `hide`                | 设置 side 内容为 `null` 或空元素                             | 侧栏隐藏                            |
| 2    | 准备完毕                     | 立刻切换 `sidePanelContent` 为新内容，同时通过 `useAnimate` 将 Body 容器的 opacity 设为 0 | 旧侧栏 exit 立即触发                |
| 3    | 旧侧栏组件开始退出           | `AnimatePresence mode="wait"` 自动播放 exit 动画             | width→0, opacity→0                  |
| 4    | exit 动画结束                | 旧组件卸载，新 Side 组件挂载到 DOM（但新 Side 容器的 opacity 为 0，用户看不见） | layout 属性准备就绪                 |
| 5    | 新 Side 挂载瞬间             | layout 动画自动播放（宽度从 0 过渡到内容宽度）               | 用户仍看不见（opacity:0）           |
| 6    | layout 动画完成              | `onLayoutAnimationComplete` 触发                             | 此时 Side 宽度已稳定                |
| 7    | 回调执行                     | ① 切换 `bodyContent` 为新 body 组件（body 容器 opacity 仍为 0）<br>② 立即 `queryAllElements` 找到 body 容器的所有直接子元素，设置 `style.opacity = 0`<br>③ 用 `useAnimate` 将 body 容器 opacity 设为 1 | 子元素被隐藏，body 淡入但内容不可见 |
| 8    | body 容器 opacity:1 动画完成 | 开始等待 `waitTime`（如需）或直接执行下一步                  | 同步或异步                          |
| 9    | 开始 body 子元素入场         | `queryAllElements` 获取 body 容器的所有直接子元素（>*），逐个用 `useAnimate` 播放动画（opacity 0→1，可配合 y 或 x 位移） | 子元素按 stagger 依次出现           |
| 10   | 全部子元素动画完成           | 页面切换结束                                                 | 用户看到完整新页面                  |



**list_to_component内部原理（DeepSeek）**

```mermaid
graph TD
    A["开始 list_to_component"] --> B{"list 是否有效"}
    B -->|"无效"| C["返回空数组"]
    B -->|"有效"| D["初始化 index=0, elements=[]"]
    D --> E["处理 default 部分"]
    E --> F{"default 数组存在且非空"}
    F -->|"否"| G
    F -->|"是"| H["遍历 default 的每个 item"]
    H --> I["生成 motion.div"]
    I --> J["key = index"]
    J --> K["initial opacity:0"]
    K --> L["transition.delay = waitTime + index * factor"]
    L --> M["添加到 elements"]
    M --> N["index += 1"]
    N --> H
    H --> O["default 部分结束"]
    O --> G["处理 custom 部分"]
    G --> P{"custom 数组存在且非空"}
    P -->|"否"| Q
    P -->|"是"| R["遍历每个 column 对象"]
    R --> S["遍历当前 column 的 list 数组"]
    S --> T["生成 motion.div"]
    T --> U["key = index"]
    U --> V["initial opacity:0"]
    V --> W["transition.delay = waitTime + index * factor"]
    W --> X["添加到 elements"]
    X --> Y["index += 1"]
    Y --> S
    S --> Z["当前 column 完成"]
    Z --> R
    R --> AA["所有 custom 完成"]
    AA --> Q["返回 elements 数组"]
    Q --> AB["结束"]
```

**注意：需要加防抖机制：当changePage调用的时候，立刻把changingPage设置为true，在切换完毕后设置为false. changePage在检查pid相等的时候顺便把changingPage检查一下，为true一样return.**
