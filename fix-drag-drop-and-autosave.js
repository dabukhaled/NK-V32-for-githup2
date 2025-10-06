// إصلاح مشكلة السحب والإفلات وتحسين الحفظ التلقائي للأفلام

// دالة لتحسين معالجة السحب والإفلات
function improveDragAndDropFunctionality() {
    console.log('تحسين وظائف السحب والإفلات...');

    // الحصول على حقول إدخال الروابط
    const urlInputs = document.querySelectorAll('input[type="text"], input[type="url"]');

    urlInputs.forEach(input => {
        // التحقق إذا كان الحقل مخصصًا للروابط
        if (input.placeholder.includes('رابط') || input.id.includes('url') || input.id.includes('link')) {
            // تحسين معالجة السحب والإفلات
            input.addEventListener('dragover', (e) => {
                e.preventDefault();
                input.classList.add('dragover');
                showNotification('اسحب الرابط إلى هنا');
            });

            input.addEventListener('dragleave', () => {
                input.classList.remove('dragover');
            });

            input.addEventListener('drop', (e) => {
                e.preventDefault();
                input.classList.remove('dragover');

                // الحصول على البيانات المنسوخة
                const droppedText = e.dataTransfer.getData('text/plain');

                // التحقق إذا كان النص يحتوي على رابط
                if (droppedText && isValidUrl(droppedText)) {
                    input.value = droppedText;
                    showNotification('تم تحديد الرابط بنجاح');
                } else if (droppedText) {
                    // إذا لم يكن رابطًا، حاول استخراج رابط من النص
                    const extractedUrl = extractUrlFromText(droppedText);
                    if (extractedUrl) {
                        input.value = extractedUrl;
                        showNotification('تم استخراج الرابط بنجاح');
                    } else {
                        showNotification('لم يتم العثور على رابط صالح في النص المسحوب');
                    }
                }
            });

            // تحسين معالجة اللصق
            input.addEventListener('paste', async (e) => {
                // تأخير قليل لقراءة النص من الحافظة
                setTimeout(async () => {
                    const pastedText = input.value.trim();
                    if (pastedText) {
                        // التحقق إذا كان النص يحتوي على رابط
                        if (isValidUrl(pastedText)) {
                            showNotification('تم لصق رابط صالح');
                        } else {
                            // إذا لم يكن رابطًا، حاول استخراج رابط من النص
                            const extractedUrl = extractUrlFromText(pastedText);
                            if (extractedUrl) {
                                input.value = extractedUrl;
                                showNotification('تم استخراج الرابط من النص اللصق');
                            } else {
                                showNotification('النص اللصق لا يحتوي على رابط صالح');
                            }
                        }
                    }
                }, 10);
            });
        }
    });

    // تحسين معالجة الأقسام الخاصة (S3 و S SITES)
    const specialSections = ['s3', 's-sites'];

    // البحث عن أقسام S3 و S SITES
    specialSections.forEach(sectionId => {
        const section = document.querySelector(`[data-category="${sectionId}"], .${sectionId}`);
        if (section) {
            // جعل القسم قابل للسحب والإفلات
            section.setAttribute('draggable', 'true');

            section.addEventListener('dragover', (e) => {
                e.preventDefault();
                section.classList.add('dragover');
            });

            section.addEventListener('dragleave', () => {
                section.classList.remove('dragover');
            });

            section.addEventListener('drop', (e) => {
                e.preventDefault();
                section.classList.remove('dragover');

                // الحصول على النص المنسوخ
                const droppedText = e.dataTransfer.getData('text/plain');

                if (droppedText && isValidUrl(droppedText)) {
                    showNotification(`تم تحديد رابط لقسم ${sectionId === 's3' ? 'الاكس S3' : 'S SITES'}`);
                    // هنا يمكنك إضافة منطق لإضافة الفيلم إلى القسم
                    addMovieToSection(sectionId, droppedText);
                } else {
                    showNotification('يرجى سحب رابط صاحق إلى هذا القسم');
                }
            });
        }
    });

    console.log('تم تحسين وظائف السحب والإفلات بنجاح');
}

// دالة للتحقق إذا كان النص يحتوي على رابط صالح
function isValidUrl(text) {
    try {
        new URL(text);
        return true;
    } catch (_) {
        // قد يكون النص يحتوي على رابط لكن ليس بصيغة كاملة
        const urlPattern = /https?:\/\/(www\.)?[-a-zA-Z0-9@:%._\+~#=]{1,256}\.[a-zA-Z0-9()]{1,6}\b([-a-zA-Z0-9()@:%_\+.~#?&//=]*)/;
        return urlPattern.test(text);
    }
}

// دالة لاستخراج الرابط من النص
function extractUrlFromText(text) {
    const urlPattern = /(https?:\/\/(www\.)?[-a-zA-Z0-9@:%._\+~#=]{1,256}\.[a-zA-Z0-9()]{1,6}\b([-a-zA-Z0-9()@:%_\+.~#?&//=]*))/;
    const match = text.match(urlPattern);
    return match ? match[0] : null;
}

// دالة لإضافة فيلم إلى قسم معين
function addMovieToSection(sectionId, url) {
    // الحصول على نموذج إضافة الأفلام
    const addForm = document.querySelector('.add-movie-form');
    if (addForm) {
        const urlInput = addForm.querySelector('input[type="text"]');
        const categorySelect = addForm.querySelector('select');

        if (urlInput && categorySelect) {
            // تعيين الرابط
            urlInput.value = url;

            // تعيين القسم المناسب
            let sectionValue = '';
            if (sectionId === 's3') {
                sectionValue = 's3'; // معرف قسم S3
            } else if (sectionId === 's-sites') {
                sectionValue = 's-sites'; // معرف قسم S SITES
            }

            if (sectionValue) {
                categorySelect.value = sectionValue;
                showNotification(`تم تحضير الفيلم للإضافة إلى قسم ${sectionId === 's3' ? 'الاكس S3' : 'S SITES'}`);

                // محاولة إضافة الفيلم تلقائياً
                setTimeout(() => {
                    const submitButton = addForm.querySelector('button[type="button"]');
                    if (submitButton) {
                        submitButton.click();
                    }
                }, 500);
            }
        }
    }
}

// دالة لتحسين الحفظ التلقائي للأفلام
function improveAutoSaveFunctionality() {
    console.log('تحسين وظائف الحفظ التلقائي...');

    // استبدال دالة الحفظ التلقائي الحالية بدالة محسنة
    window.originalAutoSaveData = window.autoSaveData;

    window.autoSaveData = function(data) {
        console.log('بدء الحفظ التلقائي للبيانات...');

        // التحقق من صحة البيانات
        if (!data || !data.movies || !data.categories) {
            console.error('بيانات غير صالحة للحفظ التلقائي');
            return false;
        }

        // إعداد بيانات كاملة للحفظ
        const fullData = {
            version: "1.0",
            lastUpdated: new Date().toISOString(),
            movies: data.movies,
            series: data.series || [],
            categories: data.categories,
            settings: {
                password: data.settings?.password || '5555',
                showSpecialSections: data.settings?.showSpecialSections || false,
                viewMode: data.settings?.viewMode || 'grid',
                sortBy: data.settings?.sortBy || 'name',
                selectedSite: data.settings?.selectedSite || '',
                selectedStar: data.settings?.selectedStar || '',
                itemsPerPage: data.settings?.itemsPerPage || 50,
                openMoviesExternally: data.settings?.openMoviesExternally !== undefined ? data.settings?.openMoviesExternally : true,
                zoomLevel: data.settings?.zoomLevel || 1,
                currentPageTitle: data.settings?.currentPageTitle || 'New Koktil-aflam v32'
            }
        };

        try {
            // استخدام دالة الحفظ من ملف database.js
            if (typeof window.DatabaseManager !== 'undefined' && 
                typeof window.DatabaseManager.saveAppData === 'function') {
                return window.DatabaseManager.saveAppData(fullData);
            } else {
                console.error('نظام قاعدة البيانات غير متوفر');
                return false;
            }
        } catch (error) {
            console.error('حدث خطأ أثناء الحفظ التلقائي:', error);
            return false;
        }
    };

    console.log('تم تحسين وظائف الحفظ التلقائي بنجاح');
}

// دالة لتهيئة التحسينات
function initializeImprovements() {
    console.log('تهيئة التحسينات...');

    // تحسين وظائف السحب والإفلات
    improveDragAndDropFunctionality();

    // تحسين وظائف الحفظ التلقائي
    improveAutoSaveFunctionality();

    // إضافة مستمع للحدث عند إضافة فيلم جديد
    const addButton = document.getElementById('add-movie-submit');
    if (addButton) {
        // تأكد من أننا لا نضيف مستمعين متكررين
        addButton.removeEventListener('click', handleMovieAddition);
        addButton.addEventListener('click', handleMovieAddition);
    }

    console.log('تم تهيئة جميع التحسينات بنجاح');
}

// دالة معالجة إضافة الأفلام
function handleMovieAddition() {
    console.log('تم إضافة فيلم جديد، سيتم حفظه تلقائياً...');

    // تأكد من أن دالة الحفظ التلقائي تعمل
    if (typeof window.autoSaveData === 'function') {
        // تأخير قليل لضمان حفظ البيانات بعد الإضافة
        setTimeout(() => {
            const saveResult = window.autoSaveData({
                movies: appState.movies,
                series: appState.series,
                categories: appState.categories,
                settings: {
                    password: appState.password,
                    showSpecialSections: appState.showSpecialSections,
                    viewMode: appState.viewMode,
                    sortBy: appState.sortBy,
                    selectedSite: appState.selectedSite,
                    selectedStar: appState.selectedStar,
                    itemsPerPage: appState.itemsPerPage,
                    openMoviesExternally: appState.openMoviesExternally,
                    zoomLevel: appState.zoomLevel,
                    currentPageTitle: appState.currentPageTitle
                }
            });

            if (saveResult) {
                console.log('تم حفظ الفيلم الجديد في ملف app_database.json بنجاح');
            } else {
                console.error('فشل حفظ الفيلم الجديد في ملف app_database.json');
            }
        }, 1000);
    }
}

// استدعاء الدالة عند تحميل الصفحة
window.addEventListener('load', () => {
    // تأخير لضمان تحميل جميع المكونات
    setTimeout(initializeImprovements, 3000);
});
