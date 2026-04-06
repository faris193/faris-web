// 1. الأقسام الأساسية (تم تعديل الهيكل ليتناسب مع الدوال)
const defaultData = {
    personal: {
        title: "عام وتواصل",
        icon: "fas fa-user",
        items: [
            { name: "يوتيوب", icon: "fab fa-youtube", url: "https://www.youtube.com", class: "icon-youtube" },
            { name: "ترجمة", icon: "fas fa-language", url: "https://translate.google.com", class: "" },
            { name: "واتساب", icon: "fab fa-whatsapp", url: "https://web.whatsapp.com", class: "icon-whatsapp" },
            { name: "جيميل", icon: "fas fa-envelope", url: "https://mail.google.com", class: "" },
            { name: "قوقل درايف", icon: "fab fa-google-drive", url: "https://drive.google.com", class: "" },
        ]
    },
        government: {
        title: "قسم حكومي",
        class: "icon-government",
        icon: "fas fa-landmark",
        items: [
            { name: "أبشر", icon: "fas fa-id-card", url: "https://absher.sa", class: "icon-government" },
            { name: "توكلنا", icon: "fas fa-shield-virus", url: "https://ta.sdaia.gov.sa", class: "icon-government" },
        ]
    }
};

// 2. تحميل البيانات المضافة من قبل المستخدم من الذاكرة
let userCategories = JSON.parse(localStorage.getItem('faris_dash_data')) || {};
let currentType = 'card';

// 3. دالة بناء القائمة الجانبية (الأقسام)
function renderSidebar(filterQuery = "") {
    const menu = document.getElementById('categoryMenu');
    if (!menu) {
        console.error("خطأ: عنصر categoryMenu غير موجود في الـ HTML");
        return;
    }

    menu.innerHTML = '';
    // دمج البيانات مع التأكد من أنها كائنات صالحة
    const allCats = { ...defaultData, ...(userCategories || {}) };
    const query = filterQuery.toLowerCase();

    // تحويل الكائن إلى مصفوفة للتأكد من وجود بيانات
    const keys = Object.keys(allCats);
    if (keys.length === 0) return;

    keys.forEach(key => {
        const category = allCats[key];
        const hasMatchingItems = category.items.some(item => item.name.toLowerCase().includes(query));
        const categoryMatches = category.title.toLowerCase().includes(query);

        if (categoryMatches || hasMatchingItems || query === "") {
            const li = document.createElement('li');
            li.id = `side-${key}`;
            li.onclick = () => showSection(key, filterQuery);
            li.innerHTML = `
                <i class="${category.icon || 'fas fa-folder'} ${category.class || ''}"></i>
                <span>${category.title}</span>
            `;
            menu.appendChild(li);
        }
    });
}

function showSection(key, query = "") {
    const grid = document.getElementById('mainGrid');
    const title = document.getElementById('sectionTitle');
    
    // دمج مصفوفة العناصر من الكود الأساسي ومن ذاكرة المستخدم لنفس القسم
    const defaultItems = (defaultData[key] && defaultData[key].items) ? defaultData[key].items : [];
    const userItems = (userCategories[key] && userCategories[key].items) ? userCategories[key].items : [];
    
    // المصفوفة الكاملة التي تحتوي على كل المواقع
    const allItems = [...defaultItems, ...userItems];
    
    const categoryInfo = defaultData[key] || userCategories[key];
    if (!grid || !categoryInfo) return;
    
    grid.innerHTML = '';
    title.innerHTML = highlightText(categoryInfo.title, query);

    const filteredItems = allItems.filter(item => 
        item.name.toLowerCase().includes(query.toLowerCase())
    );

    filteredItems.forEach(item => {
        grid.innerHTML += `
            <a href="${item.url}" target="_blank" class="card">
                <i class="${item.icon || 'fas fa-link'} ${item.class || ''}"></i>
                <span>${highlightText(item.name, query)}</span>
            </a>`;
    });

    title.className = categoryInfo.class || '';
    updateActiveSidebar(key);
}

function updateActiveSidebar(activeKey) {
    // 1. إزالة الكلاس من الكل
    const allItems = document.querySelectorAll('#categoryMenu li');
    allItems.forEach(li => li.classList.remove('active-category'));

    // 2. إضافة الكلاس للعنصر المختار
    const activeItem = document.getElementById(`side-${activeKey}`);
    if (activeItem) {
        activeItem.classList.add('active-category');
    }
}
// 5. التبديل بين إضافة كارد أو قسم
function toggleAddType(type) {
    currentType = type;
    document.getElementById('cardFields').style.display = type === 'card' ? 'block' : 'none';
    document.getElementById('sectionFields').style.display = type === 'section' ? 'block' : 'none';
    document.getElementById('typeCard').classList.toggle('active-type', type === 'card');
    document.getElementById('typeSection').classList.toggle('active-type', type === 'section');
}

// 6. حفظ البيانات
function handleSave() {
    if (currentType === 'section') {
        const name = document.getElementById('newSectionName').value;
        if (name) {
            const id = 'cat_' + Date.now();
            userCategories[id] = { title: name, icon: "fas fa-star", items: [] };
            saveAndRefresh();
        }
    } else {
        const name = document.getElementById('newName').value;
        const url = document.getElementById('newUrl').value;
        const cat = document.getElementById('newCat').value;
        
        if (name && url) {
            const newItem = { name, url, icon: "fas fa-link" };
            // إذا كان القسم المختار أساسي ولم نضف له شيئاً بعد في الذاكرة
            if (!userCategories[cat]) {
                userCategories[cat] = { ...(defaultData[cat] || {}), items: [] };
            }
            userCategories[cat].items.push(newItem);
            saveAndRefresh();
        }
    }
}

// 1. الدالة المسؤولة عن التبديل بين واجهة الإضافة والحذف
function toggleSectionMode(mode) {
    const addFields = document.getElementById('sectionAddFields');
    const deleteFields = document.getElementById('sectionDeleteFields');
    const tabAdd = document.getElementById('tabAdd');
    const tabDelete = document.getElementById('tabDelete');

    if (mode === 'add') {
        currentType = 'section';
        addFields.style.display = 'block';
        deleteFields.style.display = 'none';
        tabAdd.classList.add('active');
        tabDelete.classList.remove('active');
    } else {
        addFields.style.display = 'none';
        deleteFields.style.display = 'block';
        tabAdd.classList.remove('active');
        tabDelete.classList.add('active');
        
        // تحديث قائمة الأقسام المتاحة للحذف عند فتح واجهة الحذف
        updateDeleteSelect();
    }
}

// 2. تحديث قائمة الـ Select الخاصة بالحذف
function updateDeleteSelect() {
    const select = document.getElementById('deleteCatSelect');
    select.innerHTML = '';
    
    // ندمج كل الأقسام لكن يفضل منع حذف الأقسام الأساسية
    const allCats = { ...defaultData, ...userCategories };
    
    for (let key in allCats) {
        // إذا أردت منع حذف الأقسام الأساسية، أضف هذا الشرط:
        const isDefault = defaultData.hasOwnProperty(key);
        select.innerHTML += `<option value="${key}" ${isDefault ? 'disabled' : ''}>
            ${allCats[key].title} ${isDefault ? '(أساسي - لا يحذف)' : ''}
        </option>`;
    }
}
// 3. دالة تنفيذ الحذف الفعلي للقسم
function handleDeleteSection() {
    const catId = document.getElementById('deleteCatSelect').value;

    if (defaultData[catId]) {
        alert("لا يمكن حذف الأقسام الأساسية.");
        return;
    }

    if (confirm(`هل أنت متأكد من حذف قسم "${userCategories[catId].title}" نهائياً؟`)) {
        delete userCategories[catId];
        localStorage.setItem('faris_dash_data', JSON.stringify(userCategories));
        renderSidebar();
        closeModal();
        showSection('personal');
    }
}
// تعديل بسيط على دالة openModal للتأكد من فتحها على وضع الإضافة دائماً
function openModal() { 
    document.getElementById('addModal').style.display = 'block';
    toggleSectionMode('add'); 
}

// 1. التبديل بين إضافة وحذف موقع
function toggleWebMode(mode) {
    const addFields = document.getElementById('webAddFields');
    const deleteFields = document.getElementById('webDeleteFields');
    const tabAdd = document.getElementById('tabWebAdd');
    const tabDelete = document.getElementById('tabWebDelete');

    if (mode === 'add') {
        currentType = 'card';
        addFields.style.display = 'block';
        deleteFields.style.display = 'none';
        tabAdd.classList.add('active');
        tabDelete.classList.remove('active');
        populateCats('newCatSelectAdd'); // تعبئة قائمة الأقسام
    } else {
        addFields.style.display = 'none';
        deleteFields.style.display = 'block';
        tabAdd.classList.remove('active');
        tabDelete.classList.add('active');
        populateCats('deleteWebCatSelect'); // تعبئة قائمة الأقسام
        updateLinksSelect(); // تحديث قائمة الروابط بناءً على أول قسم
    }
}

// 2. تعبئة قوائم الأقسام (Select)
function populateCats(selectId) {
    const select = document.getElementById(selectId);
    const allCats = { ...defaultData, ...userCategories };
    select.innerHTML = '';
    for (let key in allCats) {
        select.innerHTML += `<option value="${key}">${allCats[key].title}</option>`;
    }
}

// 3. تحديث قائمة الروابط بناءً على القسم المختار
function updateLinksSelect() {
    const catKey = document.getElementById('deleteWebCatSelect').value;
    const linkSelect = document.getElementById('deleteLinkSelect');
    const allCats = { ...defaultData, ...userCategories };
    
    linkSelect.innerHTML = '';
    const items = allCats[catKey].items || [];
    
    if (items.length === 0) {
        linkSelect.innerHTML = '<option disabled>لا توجد مواقع في هذا القسم</option>';
        return;
    }

    items.forEach((item, index) => {
        linkSelect.innerHTML += `<option value="${index}">${item.name}</option>`;
    });
}

// 4. حفظ الموقع الجديد
function handleSaveWeb() {
    const name = document.getElementById('newName').value;
    const url = document.getElementById('newUrl').value;
    const cat = document.getElementById('newCatSelectAdd').value;

    if (name && url) {
        // إذا لم يكن القسم موجوداً في ذاكرة المستخدم، ننشئه ونضع فيه مصفوفة فارغة
        if (!userCategories[cat]) {
            userCategories[cat] = { 
                title: defaultData[cat] ? defaultData[cat].title : cat, 
                items: [] 
            };
        }
        
        // نضيف الموقع الجديد فقط إلى ذاكرة المستخدم
        userCategories[cat].items.push({ name, url, icon: "fas fa-link" });
        
        saveAndRefresh();
    } else {
        alert("يرجى إكمال البيانات");
    }
}

// 5. حذف موقع محدد
function handleDeleteLink() {
    const catKey = document.getElementById('deleteWebCatSelect').value;
    const linkIndex = document.getElementById('deleteLinkSelect').value;

    if (linkIndex === "" || linkIndex === null) return;

    if (confirm("هل تريد حذف هذا الموقع؟")) {
        // تأكد من وجود القسم في userCategories للتعديل عليه
        if (!userCategories[catKey]) {
            userCategories[catKey] = JSON.parse(JSON.stringify(defaultData[catKey]));
        }

        userCategories[catKey].items.splice(linkIndex, 1);
        saveAndRefresh();
        showSection(catKey);
    }
}

// تعديل دالة الفتح
function openweb() { 
    document.getElementById('addweb').style.display = 'block'; 
    toggleWebMode('add');
}
function closeweb() {
    const modal = document.getElementById('addweb');
    if (modal) {
        modal.style.display = 'none';
    }
}

// وأيضاً تأكد من وجود دالة إغلاق مودال الأقسام (في حال لم تكن موجودة)
function closeModal() {
    const modal = document.getElementById('addModal');
    if (modal) {
        modal.style.display = 'none';
    }
}

window.onclick = function(event) {
    const webModal = document.getElementById('addweb');
    const sectionModal = document.getElementById('addModal');
    
    if (event.target == webModal) {
        closeweb();
    }
    if (event.target == sectionModal) {
        closeModal();
    }
}

function saveAndRefresh() {
    localStorage.setItem('faris_dash_data', JSON.stringify(userCategories));
    renderSidebar();
    closeModal();
    // تصفير الحقول
    document.getElementById('newSectionName').value = '';
    document.getElementById('newName').value = '';
    document.getElementById('newUrl').value = '';
}

function toggleDropdown() {
    const container = document.querySelector('.menu-container');
    const menu = document.getElementById('categoryMenu');

    // 1. التعامل مع تدوير السهم (بإضافة/إزالة كلاس active)
    if (container) {
        container.classList.toggle('active');
    }

    // 2. التعامل مع إظهار وإخفاء القائمة المنسدلة
    if (menu) {
        menu.classList.toggle('show');
    }
}



// تشغيل عند التحميل
window.onload = () => {
    renderSidebar();
    showSection('personal'); // هو سيقوم بتلوين القسم تلقائياً
    const menu = document.getElementById('categoryMenu');
    const container = document.querySelector('.menu-container');
    if(menu) menu.classList.add('show');

};


// دالة البحث الذكي
function smartSearch() {
    const query = document.getElementById('sidebarSearch').value.toLowerCase();
    const allCats = { ...defaultData, ...userCategories };
    
    const menu = document.getElementById('categoryMenu');
    menu.innerHTML = ''; // تصفية القائمة الجانبية

    let firstFoundKey = null;

    for (let key in allCats) {
        const category = allCats[key];
        // التأكد إذا كان اسم القسم نفسه يحتوي على البحث أو أحد الكاردات داخله
        const hasMatchingItems = category.items.some(item => item.name.toLowerCase().includes(query));
        const categoryMatches = category.title.toLowerCase().includes(query);

        if (categoryMatches || hasMatchingItems) {
            // إذا وجدنا تطابق، نظهر القسم في السايدبار
            menu.innerHTML += `
                <li id="side-${key}" onclick="showSection('${key}', '${query}')">
                    <i class="${category.icon || 'fas fa-folder'} ${category.class || ''}"></i>
                    <span>${category.title}</span>
                </li>`;
            
            if (!firstFoundKey) firstFoundKey = key;
        }
    }

    // تحديث المحتوى الرئيسي ليعرض فقط النتائج المطابقة
    if (firstFoundKey) {
        showSection(firstFoundKey, query);
    } else {
        document.getElementById('mainGrid').innerHTML = '<p style="text-align:center; color:#666;">لا توجد نتائج مطابقة</p>';
        document.getElementById('sectionTitle').innerText = 'لا يوجد نتائج';
    }
}

// دالة تقوم بتلوين النص المطابق للبحث
function highlightText(text, query) {
    if (!query) return text;
    const regex = new RegExp(`(${query})`, 'gi'); // 'gi' تعني البحث بغض النظر عن حالة الأحرف (كبير/صغير)
    return text.replace(regex, `<span class="highlight">$1</span>`);
}