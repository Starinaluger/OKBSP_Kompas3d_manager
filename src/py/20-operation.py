# These requests do not need the links of all drawings. Any other one waits until they are read.
QUICK112={'/draftCheck2','/modelLinks200','/class71','/solid200','/pictureSave200','/videoSave2','/guideQr2','/assemblyGuide2','/showParts200','/dims200','/home56','/notify200','/record200','/graph200','/datasheet200','/clipboard','/files111','/specPreview','/spwSheet200','/spwStamp200','/notices200','/specFormats200','/specDocuments200','/specOrigin200','/specNumber200','/closeDoc200','/sheetPdf200','/templates200','/project79','/links112','/views','/projection','/savePalette','/palette','/materials','/notes','/prefs','/tabs','/add','/select','/close','/pin','/folder43','/layers','/print','/showExcel','/update'}
def draft_versions2(params,state):
    """Read only files known to this project. The browser never supplies paths."""
    files=state.get('files') or {}
    keys=params.get('keys')
    require(isinstance(keys,list) and all(isinstance(k,str) for k in keys),'Нужны ключи файлов проекта.')
    return dict(project=state.get('project'),versions={k:pathstat(Path(files[k])) for k in set(keys) if k in files})

def operation(path,params):
    if path=='/solidNotes2':return solid_notes2(params)
    if path=='/draftCheck2':return draft_versions2(params,snapshot)
    if path not in QUICK112 and snapshot.get('pending43'):links_finish()
    if path=='/links112':return links_next(params)
    if path=='/home56':return home_action(params)
    if path=='/notify200':return notify200(params)
    if path=='/clipboard':return dict(text=clipboard_text())
    if path=='/files111':return files_action(params)
    if path=='/specPreview':return spec_preview(params)
    if path=='/dims200':return dims200(params)
    if path=='/stale200':return stale200(params)
    if path=='/spwSheet200':return spw_sheet200(params)
    if path=='/spwStamp200':return spw_stamp200(params)
    if path=='/class71':return class_action71(params)
    if path=='/solid200':return solid200(params)
    if path=='/guideQr2':return guide_qr2(params)
    if path=='/assemblyGuide2':return assembly_guide2(params)
    if path=='/saveView2':return save_view2(params)
    if path=='/videoSave2':return video_save2(params)
    if path=='/pictureSave200':return picture_save200(params)
    if path=='/showParts200':return show_parts200(params)
    if path=='/notices200':return notices_action200(params)
    if path=='/sheetPdf200':return sheet_pdf200(params)
    if path=='/closeDoc200':return close_doc200(params)
    if path=='/specNumber200':return spec_number200(params)
    if path=='/record200':return record200(params)
    if path=='/graph200':return graph200(params)
    if path=='/datasheet200':return datasheet_action200(params)
    if path=='/specFormats200':return spec_formats200(params)
    if path=='/specDocuments200':return spec_documents200(params)
    if path=='/specOrigin200':return spec_origin200(params)
    if path=='/templates200':return templates_action200(params)
    if path=='/project79':return project_action(params)
    if path=='/change46':return change46(params)
    if path=='/repair45':return repair45(params)
    if path=='/modelLinks200':return model_links200(params)
    if path=='/modelBind200':return model_bind200(params)
    if path=='/views':return dict(names=custom_views(preview_model(params.get('key'))[0],True))
    if path=='/projection':return projection35(params)
    if path=='/savePalette':return save_palette35(params)
    if path=='/palette':
        file=here/'Палитра.json'
        return json.loads((file if file.is_file() else assets/'Палитра.json').read_text(encoding='utf-8-sig'))
    if path=='/preflight':return preflight(params)
    if path=='/materials':return material_action(params)
    if path=='/history':return history_action(params)
    if path=='/cdw':return cdw_action(params)
    if path=='/prefs':return prefs_save(params)
    if path=='/notes':return note_action(params)
    if path in ('/tabs','/add','/select','/close'):return tabs_action(path,params)
    if path=='/excel':return excel_export(params)
    if path=='/showExcel':
        file=reports[params['key']]
        require(file.is_file() and file.resolve()==file,'Файл недоступен')
        os.startfile(str(file));return {}
    if path=='/pin':return pin_window(params)
    if path=='/apply':return apply_changes(params)
    if path=='/update':return update(True)
    if path=='/audit':return audit()
    if path=='/remove':return remove_component(params)
    if path=='/trash':return trash(params['ids'])
    if path=='/restore':return restore()
    if path=='/folder43':
        key=params.get('key')
        require(key in snapshot['files'],'Сначала обновите проект')
        file=Path(snapshot['files'][key]);folder=file.parent
        require(folder.is_dir(),'Папка недоступна')
        if params.get('select'):
            require(file.is_file(),'Нет файла '+file.name)
            subprocess.Popen('explorer.exe /select,"'+str(file)+'"');return {}
        os.startfile(str(folder))
        return {}
    if path=='/layers':return layer_list42(params)
    if path=='/print':return print_action(params)
    if path=='/export':return export(set(params.get('ids',[])),params.get('formats',[]),specs=params.get('specs') or None,options=params)
    raise ValueError('Неизвестная операция')
