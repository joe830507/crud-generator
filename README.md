# MyBatis CRUD 產生器

貼上 `CREATE TABLE`,產生 Entity、Mapper、Mapper XML、Service、Controller(JSON API)、精簡的 `list.jsp` 與頁面設定 JS,以及全專案共用一份的 JSP tag 與 `crud-page.js`。
單一 `index.html`,沒有外部相依,可放 GitHub Pages,也可下載後離線開啟。頁面以 CSP 禁止對外連線,DDL 不會儲存。

## 專案需具備
- jQuery 3.7、Bootstrap 5(bundle 版 JS)、DataTables 1.13 或 2.x(含 Bootstrap 5 整合檔),路徑在設定區指定
- `jackson-databind`;日期選 `java.time` 時另需 `jackson-datatype-jsr310`
- 靜態資源對應:`<mvc:resources mapping="/static/**" location="/static/"/>`
- Spring MVC 的 `<mvc:annotation-driven/>`、JSTL、交易管理,以及 Spring 4.3+(未標 `@Autowired` 的建構子注入;更舊的版本請在 Service 與 Controller 模板的建構子加上 `@Autowired`)
- ViewResolver 指向 `/WEB-INF/views/` + `.jsp`
- `mapperLocations` 涵蓋 `classpath*:mapper/*.xml`,並掃描 `mapper` 套件
- POST 中文需要 `CharacterEncodingFilter`(UTF-8)

路徑、套件或寫法不同時,在「編輯模板」調整,再用「匯出」備份。**含公司慣例的設定檔不要放進公開 repo。**

## 產出的 API
| 方法 | 路徑 | 說明 |
|---|---|---|
| GET | `/{entity}` | 頁面外框 |
| GET | `/{entity}/api/list?page=&size=` | `{rows,total,page,totalPages}`,`size` 上限 100 |
| GET | `/{entity}/api/detail` | 單筆 |
| POST | `/{entity}/api/create`、`update`、`delete` | 表單格式送出,回傳 `{message}` |

錯誤以 HTTP 狀態碼區分:400 附 `fieldErrors`、404 不存在、409 重複或關聯資料無法刪除。
`Long` 與 `BigDecimal` 以字串輸出,避免 JavaScript 失去精度。頁面有 `_csrf` 時會自動帶 CSRF header。

## 共用檔
| 檔案 | 用途 |
|---|---|
| `tags/ui/layout.tag` | HTML 外框、CSS/JS 引用、CSRF meta。公司有共用 header/footer 時改這裡 |
| `tags/ui/crudPage.tag` | 標題、新增按鈕、訊息區 |
| `tags/ui/searchForm.tag`、`searchField.tag` | 查詢列 |
| `tags/ui/dataTable.tag`、`col.tag` | 表格、欄位、每列按鈕 |
| `tags/ui/formModal.tag`、`field.tag` | 新增與更新共用的 Modal 與欄位 |
| `static/js/common/crud-page.js` | Ajax、DataTables、表單送出、按鈕事件 |

修改過共用檔之後,請取消勾選「產出共用檔」,避免下次匯入 ZIP 時被覆寫。tag 內容不能寫 `<% %>` scriptlet。

**只在新增或更新出現的欄位**:`<ui:field name="code" label="代碼" only="create"/>`。
UPDATE 語法也要排除該欄位,否則會被更新成 NULL;用產生器的「新增」「更新」勾選會一併處理。

**自訂欄位顯示與按鈕**:

```jsp
<ui:dataTable>
    <jsp:attribute name="rowActions">
        <button type="button" class="btn btn-sm btn-outline-success" data-action="publish">上架</button>
    </jsp:attribute>
    <jsp:body>
        <ui:col name="isActive" label="狀態"/>
    </jsp:body>
</ui:dataTable>
```

```js
createCrudPage('#productPage', {
    renders: { isActive: v => $('<span class="badge bg-success">').text(v ? '上架' : '下架') },
    actions: { publish: (row, page) => page.post('/publish', { id: row.id }).done(page.success) }
});
```

`renders` 回傳文字會自動跳脫;需要 HTML 時回傳 jQuery 元素。
`actions` 回傳 ajax 時,會自動停用按鈕防連點並顯示錯誤。

## 在 Eclipse 使用
1. 下載 ZIP,在專案按右鍵 > Import > General > Archive File,目的地選專案根目錄。
2. 已存在的檔案會詢問是否覆寫。
3. 確認專案編碼為 UTF-8(Properties > Resource)。

`eclipse-templates.xml`:Preferences > Java > Editor > Templates > Import。輸入縮寫後按 Ctrl+Space:
`slf` logger、`cget`/`cpost`/`cjson` Controller 方法、`txm` 交易方法、`t4` JUnit 4、`sgroup`/`smap` Stream。

## 模板變數
- 全域:`basePackage` `packagePath` `author` `entity` `entityVar` `tableName` `tableComment` `tableLabel` `tableLabelAttr` `sqlTable` `orderBy` `sequence` `identityKey` `sequenceKey`
- 主鍵字串:`pkParams` `pkArgs` `pkMapperParams` `pkRequestParams`
- 欄位與清單迴圈:`columns` `pk` `nonPk` `insertColumns` `updateColumns` `listColumns` `formColumns` `searchColumns` `blockedColumns` `manualAuditCreate` `manualAuditUpdate` `imports` `pkImports`
- 前端:`jqueryPath` `bsCssPath` `bsJsPath` `dtCssPath` `dtJsPath` `dtBsJsPath` `timezone`
- 條件:`hasUpdate` `hasSearch` `hasBlocked` `validation` `mysql` `oracle` `postgres` `mssql`
- 迴圈內:`name` `sqlName` `keyColumn` `prop` `accessor` `comment` `label` `labelAttr`(傳給 tag 的顯示名稱) `javaType` `javaTypeFull` `jdbcType` `length` `datePattern` `isPk` `identity` `sequenceBased` `generated` `required` `vNotNull` `vSize` `isString` `isBoolean` `isLongText` `isPlainInput` `isUtilDate` `isBinary` `jsonString` `isNumber` `only` `fieldType` `inputType` `step` `maxLen` `placeholder` `isC` `isU` `auditNow` `first` `last`

內建模板若含 `</script>`,在 `index.html` 原始碼中要寫成 `<\/script>`;在頁面上編輯則照常寫。

## 測試
- 自動化測試:`node test/run.js`
- 產出檔案:`node test/generate.js <輸出資料夾> <ddl檔> [設定JSON] [欄位覆寫JSON]`
