/**
 * @file
 */

(function ($, CKEDITOR, drupalSettings) {

  'use strict';

  $(document).ready(function () {
    CKEDITOR.on('instanceReady', function (evt) {

    });

    // On CKEditor dialog popup, modify specified forms.
    CKEDITOR.on('dialogDefinition', function (evt) {


      var dialog = evt.data;
      if (dialog.name == 'table' || dialog.name == 'tableProperties') {
        // Get dialog contents.
        var tableInfo = evt.data.definition.getContents('info');

        var makeElement = function( name ) {
          return new CKEDITOR.dom.element( name, evt.editor.document );
        };

        // extend the onOk function.
        evt.data.definition.onOkCopy = evt.data.definition.onOk;
        evt.data.definition.onOk = function(){
          // run default onOk logic
          evt.data.definition.onOkCopy.apply(this);
          // wrap <table> with <div class="table-responsive"> if it hasn't already been
          var original_html = evt.editor.getSelection().root.getHtml();
          if(!original_html.includes('<div class="table-responsive"')){
            var new_html = '<div class="table-responsive">'+original_html+'</div>';
            evt.editor.getSelection().root.setHtml(new_html);
          }
        };

        // Set table info defaults
        var width = tableInfo.get('txtWidth');
        width['default'] = '100%';
        //width['default'] = ''; // Remove table width attribute
        //width['style'] = 'display: none';

        // Hide Height attribute
        var height = tableInfo.get('txtHeight');
        height['hidden'] = true;

        var cellSpace = tableInfo.get('txtCellSpace');
        cellSpace['default'] = '0';
        //cellSpace['default'] = ''; // Remove table cellspacing attribute
        //cellSpace['style'] = 'display: none';
        var cellPadding = tableInfo.get('txtCellPad');
        cellPadding['default'] = '0';
        //cellPadding['default'] = ''; // Remove table cellpadding attribute
        //cellPadding['style'] = 'display: none';
        var align = tableInfo.get('cmbAlign');
        // align['default'] = 'left'; Remove table align attribute
        //align['style'] = 'display: none';
        var border = tableInfo.get('txtBorder');
        border['default'] = '0';
        //border['default'] = ''; // Remove table border attribute
        //border['style'] = 'display: none';

        var summary = tableInfo.get('txtSummary');
        // Add required class to field.
        summary['onShow'] = function (a) {
          $('#' + this.domId).children('label').addClass('form-required');
        };
        // Make 'Summary' required.
        summary['validate'] = function () {
          var summaryVal = $.trim(this.getValue());
          if (summaryVal == "") {
            alert('Summary is required.');
            return false;
          }
        };

        // Reorder form fields.
        var leftColumnFields = tableInfo.elements[0].children[0].children;
        var rightColumnFields = tableInfo.elements[0].children[1].children;
        tableInfo.elements[0].children[0].children = [leftColumnFields[0], leftColumnFields[3], rightColumnFields[0], leftColumnFields[4], leftColumnFields[5]];
        tableInfo.elements[0].children[1].children = [leftColumnFields[1], rightColumnFields[1], rightColumnFields[3], rightColumnFields[4]];

        // Add select for Bootstrap themes.
        var bootstrapTheme = {
          id: 'boostrapThemes',
          type: "select",
          label: 'Bootstrap Themes',
          items: [
            ["None", ""],
            ["Striped rows", "table-striped"],
            // ["Hover rows", "table-hover"],
            // ["Condensed table", "table-condensed"]
          ],
          setup: function (a) {
            if (a.hasClass('table-striped')) {
              this.setValue('table-striped');
            } else if (a.hasClass('table-hover')) {
              this.setValue('table-hover');
            }
            else if (a.hasClass('table-condensed')) {
              this.setValue('table-condensed');
            } else {
              this.setValue('');
            }
          },
          commit: function (a, table) {
            // Make sure we remove any previously added classes.
            // For some reason we have to remove them each individually.
            table.removeClass("table");
            table.removeClass("table-striped");
            table.removeClass("table-hover");
            table.removeClass("table-condensed");

            // Add Bootstrap standard .table class.
            table.addClass('table');
            // We no longer need to add this Bootstrap class to the table element
            // table.addClass('table-responsive');

            // Set width attribute to 100%
            // so table takes full width in WYSIWIG.
            // We no longer need to add the width
            // $(table).attr("width", "100%");

            // Add selected class if one has been selected.
            var selectedClass = this.getValue();
            if (selectedClass != "") {
              // Add selected class.
              table.addClass(selectedClass);
            }
          }
        };
        tableInfo.elements[2].children.push(bootstrapTheme);

      } // end if dialog.name == 'table'


    }); // end on dialogDefinition
  }); // end on document ready

})(jQuery, CKEDITOR, drupalSettings);
