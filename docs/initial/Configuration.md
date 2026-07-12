# 配置文件

## 综述

### 符号指代

以`@`指代项目根目录

### 模块化

所有的配置会被分成一个一个模块，最后合成完整配置

开发阶段可以实现模块化方便管理，构建阶段可生成完整配置文件



## 三级结构

### InternalConfiguration

配置内容：程序内部的，不允许用户修改的，开发时确定的配置信息。

存储路径：`@/config`

存储方式：分布式存储，作为程序内部配置文件。

文件类型：`.tsx` 目的：存储标签元素。

- `@/config/internal/*.tsx`是一个模块。内容示例：

```tsx
//e.g. basics.tsx
const config = {
    appName: "exampleApp",
    displayName: "Example App",
    //...
};
export default config;
```

说明：每一个模块都默认导出一个`config`对象，作为当前模块的所有配置项。

- 最终在构建时生成`@/config/internal.tsx`，内容示例：

```tsx
//e.g. internal.tsx
const IC = { //IC=InternalConfiguration
    basics: {
        appName: "exampleApp",
        displayName: "Example App",
        //...
    },
    mods: {
        //...
    },
    //...
}
export default IC;
```

说明：`IC`的第一级key都是`模块`的文件名（不含`.tsx`后缀），第一级value则是对应模块导出的`config`的内容。



### AppDefaultConfiguration

配置内容：程序内部的，不允许用户修改的，开发时确定的默认应用程序配置。**可以被用户设置覆盖**

存储路径：`@/config`

存储方式：分布式存储，作为程序外部配置的默认值。

文件类型：`.json`

- `@/config/app/*.json` 是一个配置文件，它必须有这些结构：

```json
//e.g. basics.json
{
    "displayName": "基础设置",
    "description": "应用程序的基础设置项集合",
    "config": {
        "displayAppName": {
            "display": "应用名称",
            "description": "自定义应用名称",
            "value": "我的程序"
        },
        "displayFooter": {
            "display": "自定义页脚",
            "description": "自定义页脚信息，在屏幕右下角展示",
            "value": "我的程序"
        }
    }
}
```

说明：模块的文件名（不含后缀）就是模块名称。每一个模块必须要包括下面的元素：

1. `displayName`：在设置当中展示的模块名称
2. `description`：在设置当中展示的模块介绍
3. `config`：实际的配置json

其中，config中每一个对象的名字就是配置项名称，但是每一个对象都必须要包括这些内容：

1. `display`：在设置中展示的名字
2. `description`：在设置中展示的描述
3. `value`：实际的值字符串。

- 最终在构建时生成`@/config/app.json`，内容示例：

```json
{
    "basics": {
        "displayName": "基础设置",
        "description": "应用程序的基础设置项集合",
        "config": {
            "displayAppName": {
                "display": "应用名称",
                "description": "自定义应用名称",
                "value": "我的程序"
            },
            "displayFooter": {
                "display": "自定义页脚",
                "description": "自定义页脚信息，在屏幕右下角展示",
                "value": "我的程序"
            }
        }
    },
    "AI": {
        //...
    }
}
```

说明：第一级key都是`模块`的文件名（不含`.json`后缀），第一级value则是对应模块的内容。



### AppUserConfiguration

配置内容：程序外部的，用于存储用户修改以后的值的配置文件。

存储路径：`./.{appName}/config/config.json`

存储方式：单一文件存储，在程序外部

文件类型：`.json`

> 说明：AppUserConfiguration和最终生成的app.json内容结构完全一致。只是不需要全部都有，用户可以选择性写条目。
>
> 最终在./.{appName}/config/config.example.json里面会写入全部的默认配置信息给用户参考
>
> config.json不需要用户写display或者description字段，因为实际上也用不到。但是用户写了也是一个好事，方便他们自己看。
>
> （json不准出现注释）



**三级结构中，只有AppUserConfiguration可以改动。**



## 配置操作具体实现

`AppUserConfiguration`和`AppDefaultConfiguration`可能日后会有多配置，所以用类实现。

`InternalConfiguration`并不需要多配置，直接用函数。

**所有类都不允许直接create新的条目（如果用户硬create，随便。但是我不留接口），如日后有相关需要，则日后新增有关功能，第一版不实现相关内容。**

### IC

> 注：所有的key都是module.key格式的string

直接写一个`getInternalConfig`函数并且export出来。

### AC类

类名：AC

方法：`get(key: string) -> value: any`, `set(key: string, value: any) -> boolean`

构造函数：接受`AUCPath: string`作为路径。

方法实现：

- `get`：首先试图去AUCPath内部获取对应值，得不到就取ADC那里读
- `set`：先确认ADC里面存在这个key，再写AUC。不是为了防止用户新建，而是为了防止开发时拼错。



