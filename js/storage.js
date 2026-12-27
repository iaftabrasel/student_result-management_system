(function (global) {
  'use strict';

  var SRMS = global.SRMS = global.SRMS || {};

  var STORAGE_KEY = 'srms_data_v1';
  var SESSION_KEY = 'srms_session_v1';
  var SCHEMA_VERSION = 1;
  var DEFAULT_PASSWORD = 'admin123';

  var DEFAULT_GRADING_SCALE = [
    { min: 80, max: 100, grade: 'A+', point: 5.00 },
    { min: 70, max: 79,  grade: 'A',  point: 4.00 },
    { min: 60, max: 69,  grade: 'A-', point: 3.50 },
    { min: 50, max: 59,  grade: 'B',  point: 3.00 },
    { min: 40, max: 49,  grade: 'C',  point: 2.00 },
    { min: 33, max: 39,  grade: 'D',  point: 1.00 },
    { min: 0,  max: 32,  grade: 'F',  point: 0.00 }
  ];

  // Compact pure-JS SHA-256 (works offline on file:// with zero dependencies)
  function sha256(ascii) {
    function rightRotate(value, amount) {
      return (value >>> amount) | (value << (32 - amount));
    }

    var utf8 = unescape(encodeURIComponent(String(ascii)));
    var mathPow = Math.pow;
    var maxWord = mathPow(2, 32);
    var lengthProperty = 'length';
    var i, j;
    var result = '';
    var words = [];
    var asciiBitLength = utf8[lengthProperty] * 8;
    var hash = [];
    var k = [];
    var primeCounter = 0;

    var isComposite = {};
    for (var candidate = 2; primeCounter < 64; candidate++) {
      if (!isComposite[candidate]) {
        for (i = 0; i < 313; i += candidate) {
          isComposite[i] = candidate;
        }
        hash[primeCounter] = (mathPow(candidate, 0.5) * maxWord) | 0;
        k[primeCounter++] = (mathPow(candidate, 1 / 3) * maxWord) | 0;
      }
    }

    utf8 += '\x80';
    while ((utf8[lengthProperty] % 64) - 56) utf8 += '\x00';
    for (i = 0; i < utf8[lengthProperty]; i++) {
      j = utf8.charCodeAt(i);
      words[i >> 2] |= j << (((3 - i) % 4) * 8);
    }
    words[words[lengthProperty]] = (asciiBitLength / maxWord) | 0;
    words[words[lengthProperty]] = asciiBitLength;

    for (j = 0; j < words[lengthProperty];) {
      var w = words.slice(j, (j += 16));
      var oldHash = hash;
      hash = hash.slice(0, 8);

      for (i = 0; i < 64; i++) {
        var w15 = w[i - 15], w2 = w[i - 2];
        var a = hash[0], e = hash[4];
        var temp1 = hash[7]
          + (rightRotate(e, 6) ^ rightRotate(e, 11) ^ rightRotate(e, 25))
          + ((e & hash[5]) ^ (~e & hash[6]))
          + k[i]
          + (w[i] = (i < 16) ? w[i] : (
            w[i - 16]
            + (rightRotate(w15, 7) ^ rightRotate(w15, 18) ^ (w15 >>> 3))
            + w[i - 7]
            + (rightRotate(w2, 17) ^ rightRotate(w2, 19) ^ (w2 >>> 10))
          ) | 0);
        var temp2 = (rightRotate(a, 2) ^ rightRotate(a, 13) ^ rightRotate(a, 22))
          + ((a & hash[1]) ^ (a & hash[2]) ^ (hash[1] & hash[2]));

        hash = [(temp1 + temp2) | 0].concat(hash);
        hash[4] = (hash[4] + temp1) | 0;
      }

      for (i = 0; i < 8; i++) {
        hash[i] = (hash[i] + oldHash[i]) | 0;
      }
    }

    for (i = 0; i < 8; i++) {
      for (j = 3; j + 1; j--) {
        var b = (hash[i] >> (j * 8)) & 255;
        result += (b < 16 ? '0' : '') + b.toString(16);
      }
    }
    return result;
  }

  function makeSalt() {
    var chars = 'abcdefghijklmnopqrstuvwxyz0123456789';
    var out = '';
    for (var i = 0; i < 16; i++) {
      out += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return out;
  }

  function hashPassword(password, salt) {
    return sha256(String(salt) + ':' + String(password));
  }

  function generateId(prefix) {
    return prefix + '_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 7);
  }

  function clone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function trimStr(val) {
    return typeof val === 'string' ? val.trim() : '';
  }

  function normKey(val) {
    return trimStr(val).toLowerCase();
  }

  function isPlainObject(val) {
    return val !== null && typeof val === 'object' && !Array.isArray(val);
  }

  function createEmptyData(existingSettings) {
    var salt = makeSalt();
    var settings = {
      instituteName: 'Greenfield Model School',
      instituteSubtitle: 'Academic Result Management System',
      passwordSalt: salt,
      passwordHash: hashPassword(DEFAULT_PASSWORD, salt),
      gradingScale: clone(DEFAULT_GRADING_SCALE)
    };
    if (existingSettings && isPlainObject(existingSettings)) {
      if (existingSettings.passwordSalt && existingSettings.passwordHash) {
        settings.passwordSalt = existingSettings.passwordSalt;
        settings.passwordHash = existingSettings.passwordHash;
      }
      if (trimStr(existingSettings.instituteName)) {
        settings.instituteName = trimStr(existingSettings.instituteName);
      }
      if (typeof existingSettings.instituteSubtitle === 'string') {
        settings.instituteSubtitle = existingSettings.instituteSubtitle.trim();
      }
    }
    return {
      version: SCHEMA_VERSION,
      settings: settings,
      students: [],
      subjects: [],
      exams: [],
      marks: {}
    };
  }

  function loadData() {
    var raw = null;
    try {
      raw = global.localStorage.getItem(STORAGE_KEY);
    } catch (err) {
      throw new Error('localStorage is not accessible in this browser context.');
    }

    if (!raw) {
      var initial = createEmptyData();
      saveData(initial);
      return initial;
    }

    try {
      var parsed = JSON.parse(raw);
      if (!isPlainObject(parsed) || parsed.version !== SCHEMA_VERSION) {
        var reset = createEmptyData();
        saveData(reset);
        return reset;
      }
      if (!Array.isArray(parsed.students)) parsed.students = [];
      if (!Array.isArray(parsed.subjects)) parsed.subjects = [];
      if (!Array.isArray(parsed.exams)) parsed.exams = [];
      if (!isPlainObject(parsed.marks)) parsed.marks = {};
      if (!isPlainObject(parsed.settings)) {
        parsed.settings = createEmptyData().settings;
      }
      if (!Array.isArray(parsed.settings.gradingScale) || parsed.settings.gradingScale.length === 0) {
        parsed.settings.gradingScale = clone(DEFAULT_GRADING_SCALE);
      }
      if (!parsed.settings.passwordSalt || !parsed.settings.passwordHash) {
        var s = makeSalt();
        parsed.settings.passwordSalt = s;
        parsed.settings.passwordHash = hashPassword(DEFAULT_PASSWORD, s);
      }
      return parsed;
    } catch (err) {
      var fallback = createEmptyData();
      saveData(fallback);
      return fallback;
    }
  }

  function saveData(data) {
    try {
      global.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch (err) {
      throw new Error('Failed to save data to localStorage (storage may be full).');
    }
  }

  // Validate grading scale: integer bounds 0..100, non-overlapping, full coverage
  function validateGradingScale(scale) {
    var errors = [];
    if (!Array.isArray(scale) || scale.length === 0) {
      return { valid: false, errors: ['Grading scale must contain at least one row.'], normalized: [] };
    }

    var normalized = [];
    scale.forEach(function (row, idx) {
      var rowNum = idx + 1;
      if (!isPlainObject(row)) {
        errors.push('Grade row ' + rowNum + ' is invalid.');
        return;
      }
      var min = Number(row.min);
      var max = Number(row.max);
      var point = Number(row.point);
      var grade = trimStr(row.grade);

      if (!Number.isFinite(min) || !Number.isInteger(min) || min < 0 || min > 100) {
        errors.push('Row ' + rowNum + ': Min % must be an integer between 0 and 100.');
      }
      if (!Number.isFinite(max) || !Number.isInteger(max) || max < 0 || max > 100) {
        errors.push('Row ' + rowNum + ': Max % must be an integer between 0 and 100.');
      }
      if (Number.isFinite(min) && Number.isFinite(max) && min > max) {
        errors.push('Row ' + rowNum + ': Min % cannot exceed Max %.');
      }
      if (!grade) {
        errors.push('Row ' + rowNum + ': Letter grade is required.');
      }
      if (!Number.isFinite(point) || point < 0 || point > 5) {
        errors.push('Row ' + rowNum + ': Grade point must be between 0.00 and 5.00.');
      }
      normalized.push({
        min: min,
        max: max,
        grade: grade,
        point: Math.round(point * 100) / 100
      });
    });

    if (errors.length > 0) {
      return { valid: false, errors: errors, normalized: [] };
    }

    normalized.sort(function (a, b) {
      return a.min - b.min;
    });

    if (normalized[0].min !== 0) {
      errors.push('Grading scale must start at 0%.');
    }
    if (normalized[normalized.length - 1].max !== 100) {
      errors.push('Grading scale must end at 100%.');
    }
    for (var i = 1; i < normalized.length; i++) {
      var prev = normalized[i - 1];
      var curr = normalized[i];
      if (curr.min <= prev.max) {
        errors.push('Ranges overlap between ' + prev.grade + ' (' + prev.min + '-' + prev.max + ') and ' + curr.grade + ' (' + curr.min + '-' + curr.max + ').');
      } else if (curr.min > prev.max + 1) {
        errors.push('Gap in grading scale between ' + prev.max + '% and ' + curr.min + '%.');
      }
    }

    normalized.sort(function (a, b) {
      return b.min - a.min;
    });

    return { valid: errors.length === 0, errors: errors, normalized: normalized };
  }

  function hasDuplicateRoll(students, candidate, excludeId) {
    var targetClass = normKey(candidate.className);
    var targetSection = normKey(candidate.section);
    var targetSession = normKey(candidate.session);
    var targetRoll = normKey(candidate.roll);

    return students.some(function (s) {
      if (excludeId && s.id === excludeId) return false;
      return (
        normKey(s.className) === targetClass &&
        normKey(s.section) === targetSection &&
        normKey(s.session) === targetSession &&
        normKey(s.roll) === targetRoll
      );
    });
  }

  function hasDuplicateStudentCode(students, studentId, excludeId) {
    var target = normKey(studentId);
    return students.some(function (s) {
      if (excludeId && s.id === excludeId) return false;
      return normKey(s.studentId) === target;
    });
  }

  // Strictly validate backup JSON before restore
  function validateBackupData(raw) {
    var errors = [];
    if (!isPlainObject(raw)) {
      return { valid: false, errors: ['Backup file must contain a JSON object.'], summary: null, normalized: null };
    }
    if (raw.version !== SCHEMA_VERSION) {
      errors.push('Unsupported backup version (expected version ' + SCHEMA_VERSION + ').');
    }

    // Settings
    if (!isPlainObject(raw.settings)) {
      errors.push('Missing or invalid "settings" section.');
    }
    var cleanSettings = null;
    if (isPlainObject(raw.settings)) {
      var instName = trimStr(raw.settings.instituteName);
      if (!instName) errors.push('Settings: instituteName is required.');

      var pSalt = trimStr(raw.settings.passwordSalt);
      var pHash = trimStr(raw.settings.passwordHash);
      if (!pSalt || !/^[a-f0-9]{64}$/i.test(pHash)) {
        errors.push('Settings: invalid password hash or salt.');
      }

      var scaleCheck = validateGradingScale(raw.settings.gradingScale);
      if (!scaleCheck.valid) {
        scaleCheck.errors.forEach(function (e) { errors.push('Settings gradingScale: ' + e); });
      }

      cleanSettings = {
        instituteName: instName,
        instituteSubtitle: trimStr(raw.settings.instituteSubtitle),
        passwordSalt: pSalt,
        passwordHash: pHash.toLowerCase(),
        gradingScale: scaleCheck.normalized
      };
    }

    // Students
    var cleanStudents = [];
    var studentIdMap = {};
    var studentCodeSet = {};
    var rollKeySet = {};
    if (!Array.isArray(raw.students)) {
      errors.push('Missing or invalid "students" array.');
    } else {
      raw.students.forEach(function (s, idx) {
        var label = 'Student #' + (idx + 1);
        if (!isPlainObject(s)) {
          errors.push(label + ' must be an object.');
          return;
        }
        var id = trimStr(s.id);
        var studentId = trimStr(s.studentId);
        var name = trimStr(s.name);
        var roll = trimStr(String(s.roll === undefined || s.roll === null ? '' : s.roll));
        var className = trimStr(s.className);
        var section = trimStr(s.section);
        var session = trimStr(s.session);
        if (!id || !studentId || !name || !roll || !className || !section || !session) {
          errors.push(label + ' is missing required fields (id, studentId, name, roll, className, section, session).');
          return;
        }
        if (studentIdMap[id]) {
          errors.push(label + ': duplicate internal id "' + id + '".');
          return;
        }
        var codeKey = normKey(studentId);
        if (studentCodeSet[codeKey]) {
          errors.push(label + ': duplicate Student ID "' + studentId + '".');
          return;
        }
        var rollKey = normKey(className) + '|' + normKey(section) + '|' + normKey(session) + '|' + normKey(roll);
        if (rollKeySet[rollKey]) {
          errors.push(label + ': duplicate roll "' + roll + '" in ' + className + ' (' + section + ', ' + session + ').');
          return;
        }
        studentIdMap[id] = true;
        studentCodeSet[codeKey] = true;
        rollKeySet[rollKey] = true;
        cleanStudents.push({
          id: id,
          studentId: studentId,
          name: name,
          roll: roll,
          className: className,
          section: section,
          session: session,
          guardianName: trimStr(s.guardianName),
          phone: trimStr(s.phone),
          isSample: Boolean(s.isSample),
          createdAt: trimStr(s.createdAt) || new Date().toISOString()
        });
      });
    }

    // Subjects
    var cleanSubjects = [];
    var subjectById = {};
    var subjectCodeSet = {};
    if (!Array.isArray(raw.subjects)) {
      errors.push('Missing or invalid "subjects" array.');
    } else {
      raw.subjects.forEach(function (sub, idx) {
        var label = 'Subject #' + (idx + 1);
        if (!isPlainObject(sub)) {
          errors.push(label + ' must be an object.');
          return;
        }
        var id = trimStr(sub.id);
        var className = trimStr(sub.className);
        var code = trimStr(sub.code);
        var name = trimStr(sub.name);
        var fullMarks = Number(sub.fullMarks);
        var passMarks = Number(sub.passMarks);
        if (!id || !className || !code || !name) {
          errors.push(label + ' is missing required fields (id, className, code, name).');
          return;
        }
        if (subjectById[id]) {
          errors.push(label + ': duplicate subject id "' + id + '".');
          return;
        }
        var codeKey = normKey(className) + '|' + normKey(code);
        if (subjectCodeSet[codeKey]) {
          errors.push(label + ': duplicate subject code "' + code + '" in ' + className + '.');
          return;
        }
        if (!Number.isFinite(fullMarks) || fullMarks <= 0) {
          errors.push(label + ': fullMarks must be a positive number.');
          return;
        }
        if (!Number.isFinite(passMarks) || passMarks < 0 || passMarks > fullMarks) {
          errors.push(label + ': passMarks must be between 0 and fullMarks.');
          return;
        }
        var cleaned = {
          id: id,
          className: className,
          code: code,
          name: name,
          fullMarks: fullMarks,
          passMarks: passMarks,
          isOptional: Boolean(sub.isOptional),
          isSample: Boolean(sub.isSample)
        };
        subjectById[id] = cleaned;
        subjectCodeSet[codeKey] = true;
        cleanSubjects.push(cleaned);
      });
    }

    // Exams
    var cleanExams = [];
    var examIdMap = {};
    var examKeySet = {};
    if (!Array.isArray(raw.exams)) {
      errors.push('Missing or invalid "exams" array.');
    } else {
      raw.exams.forEach(function (ex, idx) {
        var label = 'Exam #' + (idx + 1);
        if (!isPlainObject(ex)) {
          errors.push(label + ' must be an object.');
          return;
        }
        var id = trimStr(ex.id);
        var name = trimStr(ex.name);
        var className = trimStr(ex.className);
        var session = trimStr(ex.session);
        if (!id || !name || !className || !session) {
          errors.push(label + ' is missing required fields (id, name, className, session).');
          return;
        }
        if (examIdMap[id]) {
          errors.push(label + ': duplicate exam id "' + id + '".');
          return;
        }
        var eKey = normKey(className) + '|' + normKey(session) + '|' + normKey(name);
        if (examKeySet[eKey]) {
          errors.push(label + ': duplicate exam "' + name + '" for ' + className + ' (' + session + ').');
          return;
        }
        examIdMap[id] = true;
        examKeySet[eKey] = true;
        cleanExams.push({
          id: id,
          name: name,
          className: className,
          session: session,
          date: trimStr(ex.date),
          isSample: Boolean(ex.isSample),
          createdAt: trimStr(ex.createdAt) || new Date().toISOString()
        });
      });
    }

    // Marks
    var cleanMarks = {};
    var marksEntryCount = 0;
    if (!isPlainObject(raw.marks)) {
      errors.push('Missing or invalid "marks" object.');
    } else {
      Object.keys(raw.marks).forEach(function (examId) {
        if (!examIdMap[examId]) {
          errors.push('Marks reference missing exam id "' + examId + '".');
          return;
        }
        var examBlock = raw.marks[examId];
        if (!isPlainObject(examBlock)) {
          errors.push('Marks block for exam "' + examId + '" must be an object.');
          return;
        }
        cleanMarks[examId] = {};
        Object.keys(examBlock).forEach(function (studentKey) {
          if (!studentIdMap[studentKey]) {
            errors.push('Marks reference missing student id "' + studentKey + '".');
            return;
          }
          var stuBlock = examBlock[studentKey];
          if (!isPlainObject(stuBlock)) {
            errors.push('Marks block for student "' + studentKey + '" must be an object.');
            return;
          }
          cleanMarks[examId][studentKey] = {};
          Object.keys(stuBlock).forEach(function (subjectId) {
            var subj = subjectById[subjectId];
            if (!subj) {
              errors.push('Marks reference missing subject id "' + subjectId + '".');
              return;
            }
            var cell = stuBlock[subjectId];
            if (!isPlainObject(cell)) {
              errors.push('Invalid mark entry for subject "' + subj.name + '".');
              return;
            }
            var absent = Boolean(cell.absent);
            var obtained = cell.obtained;
            if (absent) {
              cleanMarks[examId][studentKey][subjectId] = { obtained: null, absent: true };
              marksEntryCount++;
            } else if (obtained === null || obtained === undefined) {
              cleanMarks[examId][studentKey][subjectId] = { obtained: null, absent: false };
            } else {
              var num = Number(obtained);
              if (!Number.isFinite(num) || num < 0 || num > subj.fullMarks) {
                errors.push('Mark for "' + subj.name + '" (' + obtained + ') is out of valid range 0–' + subj.fullMarks + '.');
                return;
              }
              cleanMarks[examId][studentKey][subjectId] = { obtained: num, absent: false };
              marksEntryCount++;
            }
          });
        });
      });
    }

    var summary = {
      instituteName: cleanSettings ? cleanSettings.instituteName : '',
      students: cleanStudents.length,
      subjects: cleanSubjects.length,
      exams: cleanExams.length,
      markEntries: marksEntryCount
    };

    return {
      valid: errors.length === 0,
      errors: errors,
      summary: summary,
      normalized: errors.length === 0 ? {
        version: SCHEMA_VERSION,
        settings: cleanSettings,
        students: cleanStudents,
        subjects: cleanSubjects,
        exams: cleanExams,
        marks: cleanMarks
      } : null
    };
  }

  // Deterministic rich sample data covering pass, fail, absent, 4th-subject bonus & cap, and tie-break
  function buildSampleData() {
    var now = new Date().toISOString();

    var subjects = [
      // Class 10
      { id: 'smp_sub_10_ban', className: 'Class 10', code: '101', name: 'Bangla',      fullMarks: 100, passMarks: 33, isOptional: false, isSample: true },
      { id: 'smp_sub_10_eng', className: 'Class 10', code: '107', name: 'English',     fullMarks: 100, passMarks: 33, isOptional: false, isSample: true },
      { id: 'smp_sub_10_mat', className: 'Class 10', code: '109', name: 'Mathematics', fullMarks: 100, passMarks: 33, isOptional: false, isSample: true },
      { id: 'smp_sub_10_phy', className: 'Class 10', code: '136', name: 'Physics',     fullMarks: 100, passMarks: 33, isOptional: false, isSample: true },
      { id: 'smp_sub_10_che', className: 'Class 10', code: '137', name: 'Chemistry',   fullMarks: 100, passMarks: 33, isOptional: false, isSample: true },
      { id: 'smp_sub_10_hma', className: 'Class 10', code: '126', name: 'Higher Math', fullMarks: 100, passMarks: 33, isOptional: true,  isSample: true },
      // Class 9
      { id: 'smp_sub_9_ban', className: 'Class 9', code: '101', name: 'Bangla',      fullMarks: 100, passMarks: 33, isOptional: false, isSample: true },
      { id: 'smp_sub_9_eng', className: 'Class 9', code: '107', name: 'English',     fullMarks: 100, passMarks: 33, isOptional: false, isSample: true },
      { id: 'smp_sub_9_mat', className: 'Class 9', code: '109', name: 'Mathematics', fullMarks: 100, passMarks: 33, isOptional: false, isSample: true },
      { id: 'smp_sub_9_sci', className: 'Class 9', code: '127', name: 'Science',     fullMarks: 100, passMarks: 33, isOptional: false, isSample: true },
      { id: 'smp_sub_9_agr', className: 'Class 9', code: '134', name: 'Agriculture', fullMarks: 100, passMarks: 33, isOptional: true,  isSample: true }
    ];

    var students = [
      // Class 10 (8 students covering every grading edge case)
      { id: 'smp_stu_1', studentId: 'S-2026-001', name: 'Ayesha Siddiqua',  roll: '1', className: 'Class 10', section: 'A', session: '2026', guardianName: 'Md. Karim Uddin',     phone: '01711-100001', isSample: true, createdAt: now },
      { id: 'smp_stu_2', studentId: 'S-2026-002', name: 'Rahim Chowdhury',  roll: '2', className: 'Class 10', section: 'A', session: '2026', guardianName: 'Salim Chowdhury',     phone: '01711-100002', isSample: true, createdAt: now },
      { id: 'smp_stu_3', studentId: 'S-2026-003', name: 'Nusrat Jahan',     roll: '3', className: 'Class 10', section: 'A', session: '2026', guardianName: 'Farhana Akter',       phone: '01711-100003', isSample: true, createdAt: now },
      { id: 'smp_stu_4', studentId: 'S-2026-004', name: 'Tanvir Ahmed',     roll: '4', className: 'Class 10', section: 'A', session: '2026', guardianName: 'Kabir Ahmed',         phone: '01711-100004', isSample: true, createdAt: now },
      { id: 'smp_stu_5', studentId: 'S-2026-005', name: 'Mehedi Hasan',     roll: '5', className: 'Class 10', section: 'B', session: '2026', guardianName: 'Rafiqul Islam',       phone: '01711-100005', isSample: true, createdAt: now },
      { id: 'smp_stu_6', studentId: 'S-2026-006', name: 'Sadia Afrin',      roll: '6', className: 'Class 10', section: 'B', session: '2026', guardianName: 'Kamrul Hasan',        phone: '01711-100006', isSample: true, createdAt: now },
      { id: 'smp_stu_7', studentId: 'S-2026-007', name: 'Imran Hossain',    roll: '7', className: 'Class 10', section: 'B', session: '2026', guardianName: 'Delwar Hossain',      phone: '01711-100007', isSample: true, createdAt: now },
      { id: 'smp_stu_8', studentId: 'S-2026-008', name: 'Farzana Yasmin',   roll: '8', className: 'Class 10', section: 'B', session: '2026', guardianName: 'Mizanur Rahman',      phone: '01711-100008', isSample: true, createdAt: now },
      // Class 9 (4 students)
      { id: 'smp_stu_9',  studentId: 'S-2026-101', name: 'Arifur Rahman',   roll: '1', className: 'Class 9', section: 'A', session: '2026', guardianName: 'Habibur Rahman',     phone: '01811-200001', isSample: true, createdAt: now },
      { id: 'smp_stu_10', studentId: 'S-2026-102', name: 'Tasnim Tabassum', roll: '2', className: 'Class 9', section: 'A', session: '2026', guardianName: 'Shafiqul Alam',      phone: '01811-200002', isSample: true, createdAt: now },
      { id: 'smp_stu_11', studentId: 'S-2026-103', name: 'Sakib Al Mamun',  roll: '3', className: 'Class 9', section: 'B', session: '2026', guardianName: 'Al Mamun',           phone: '01811-200003', isSample: true, createdAt: now },
      { id: 'smp_stu_12', studentId: 'S-2026-104', name: 'Maliha Islam',    roll: '4', className: 'Class 9', section: 'B', session: '2026', guardianName: 'Nazrul Islam',       phone: '01811-200004', isSample: true, createdAt: now }
    ];

    var exams = [
      { id: 'smp_ex_10_fin', name: 'Final Exam 2026',  className: 'Class 10', session: '2026', date: '2026-11-20', isSample: true, createdAt: now },
      { id: 'smp_ex_9_hy',   name: 'Half Yearly 2026', className: 'Class 9',  session: '2026', date: '2026-06-15', isSample: true, createdAt: now }
    ];

    function cell(v) {
      if (v === 'ABS') return { obtained: null, absent: true };
      if (v === null || v === undefined) return { obtained: null, absent: false };
      return { obtained: v, absent: false };
    }

    var marks = {
      smp_ex_10_fin: {
        // Case 1: High scorer, 4th-subject bonus pushes raw GPA above 5.00 -> capped at 5.00
        smp_stu_1: {
          smp_sub_10_ban: cell(88), smp_sub_10_eng: cell(84), smp_sub_10_mat: cell(92),
          smp_sub_10_phy: cell(86), smp_sub_10_che: cell(90), smp_sub_10_hma: cell(85)
        },
        // Case 2: Another 5.00 GPA (via bonus: 4 A+ + 1 A = 24, + HMA A+ bonus 3 => 27/5 = 5.40 -> 5.00), lower total than Ayesha (tie-breaker!)
        smp_stu_2: {
          smp_sub_10_ban: cell(81), smp_sub_10_eng: cell(75), smp_sub_10_mat: cell(84),
          smp_sub_10_phy: cell(82), smp_sub_10_che: cell(80), smp_sub_10_hma: cell(82)
        },
        // Case 3: Normal Pass with partial 4th-subject bonus (HMA=72 -> A=4.00 -> bonus 2.00)
        // Comp: 65(3.5)+62(3.5)+74(4.0)+58(3.0)+71(4.0) = 18.0; +2.0 = 20.0/5 = 4.00 (A)
        smp_stu_3: {
          smp_sub_10_ban: cell(65), smp_sub_10_eng: cell(62), smp_sub_10_mat: cell(74),
          smp_sub_10_phy: cell(58), smp_sub_10_che: cell(71), smp_sub_10_hma: cell(72)
        },
        // Case 4: Pass even though 4th subject (Higher Math) is FAILED (25 < 33)!
        // Comp: 55(3.0)+60(3.5)+52(3.0)+48(2.0)+56(3.0) = 14.5; bonus = 0 => 2.90 (C)
        smp_stu_4: {
          smp_sub_10_ban: cell(55), smp_sub_10_eng: cell(60), smp_sub_10_mat: cell(52),
          smp_sub_10_phy: cell(48), smp_sub_10_che: cell(56), smp_sub_10_hma: cell(25)
        },
        // Case 5: Pass where 4th subject is ABSENT (does not fail student!)
        // Comp: 70(4.0)+66(3.5)+68(3.5)+61(3.5)+59(3.0) = 17.5; bonus = 0 => 3.50 (A-)
        smp_stu_5: {
          smp_sub_10_ban: cell(70), smp_sub_10_eng: cell(66), smp_sub_10_mat: cell(68),
          smp_sub_10_phy: cell(61), smp_sub_10_che: cell(59), smp_sub_10_hma: cell('ABS')
        },
        // Case 6: FAIL in a compulsory subject (Math=28 < 33) despite high marks elsewhere -> GPA 0.00
        smp_stu_6: {
          smp_sub_10_ban: cell(82), smp_sub_10_eng: cell(78), smp_sub_10_mat: cell(28),
          smp_sub_10_phy: cell(74), smp_sub_10_che: cell(76), smp_sub_10_hma: cell(80)
        },
        // Case 7: ABSENT in a compulsory subject (Physics) -> Fail, GPA 0.00
        smp_stu_7: {
          smp_sub_10_ban: cell(72), smp_sub_10_eng: cell(68), smp_sub_10_mat: cell(64),
          smp_sub_10_phy: cell('ABS'), smp_sub_10_che: cell(66), smp_sub_10_hma: cell(60)
        },
        // Case 8: Passing with 4th subject = C (2.00 -> bonus 0.00)
        // Comp: 42(2.0)+45(2.0)+38(1.0)+51(3.0)+44(2.0) = 10.0; bonus = 0 => 2.00 (C)
        smp_stu_8: {
          smp_sub_10_ban: cell(42), smp_sub_10_eng: cell(45), smp_sub_10_mat: cell(38),
          smp_sub_10_phy: cell(51), smp_sub_10_che: cell(44), smp_sub_10_hma: cell(46)
        }
      },
      smp_ex_9_hy: {
        smp_stu_9: {
          smp_sub_9_ban: cell(78), smp_sub_9_eng: cell(82), smp_sub_9_mat: cell(85),
          smp_sub_9_sci: cell(76), smp_sub_9_agr: cell(88)
        },
        smp_stu_10: {
          smp_sub_9_ban: cell(66), smp_sub_9_eng: cell(71), smp_sub_9_mat: cell(62),
          smp_sub_9_sci: cell(69), smp_sub_9_agr: cell(74)
        },
        smp_stu_11: {
          smp_sub_9_ban: cell(45), smp_sub_9_eng: cell(29), smp_sub_9_mat: cell(52),
          smp_sub_9_sci: cell(48), smp_sub_9_agr: cell(61)
        },
        smp_stu_12: {
          smp_sub_9_ban: cell(58), smp_sub_9_eng: cell(61), smp_sub_9_mat: cell(55),
          smp_sub_9_sci: cell(60), smp_sub_9_agr: cell(50)
        }
      }
    };

    return { subjects: subjects, students: students, exams: exams, marks: marks };
  }

  // Public storage module API
  var storage = {
    DEFAULT_PASSWORD: DEFAULT_PASSWORD,
    SCHEMA_VERSION: SCHEMA_VERSION,

    getDefaultGradingScale: function () {
      return clone(DEFAULT_GRADING_SCALE);
    },

    validateGradingScale: validateGradingScale,

    // Auth / session
    isAuthenticated: function () {
      try {
        return global.sessionStorage.getItem(SESSION_KEY) === '1';
      } catch (err) {
        return false;
      }
    },

    setAuthenticated: function (flag) {
      try {
        if (flag) {
          global.sessionStorage.setItem(SESSION_KEY, '1');
        } else {
          global.sessionStorage.removeItem(SESSION_KEY);
        }
      } catch (err) {
        // Ignore sessionStorage restrictions silently
      }
    },

    verifyPassword: function (password) {
      var data = loadData();
      var computed = hashPassword(password, data.settings.passwordSalt);
      return computed === data.settings.passwordHash;
    },

    isUsingDefaultPassword: function () {
      var data = loadData();
      return hashPassword(DEFAULT_PASSWORD, data.settings.passwordSalt) === data.settings.passwordHash;
    },

    changePassword: function (currentPassword, newPassword) {
      var data = loadData();
      if (hashPassword(currentPassword, data.settings.passwordSalt) !== data.settings.passwordHash) {
        throw new Error('Current password is incorrect.');
      }
      var pwd = String(newPassword || '');
      if (pwd.length < 4) {
        throw new Error('New password must be at least 4 characters long.');
      }
      var salt = makeSalt();
      data.settings.passwordSalt = salt;
      data.settings.passwordHash = hashPassword(pwd, salt);
      saveData(data);
    },

    // Settings
    getSettings: function () {
      return clone(loadData().settings);
    },

    updateSettings: function (patch) {
      var data = loadData();
      if (patch.instituteName !== undefined) {
        var name = trimStr(patch.instituteName);
        if (!name) throw new Error('Institute name is required.');
        data.settings.instituteName = name;
      }
      if (patch.instituteSubtitle !== undefined) {
        data.settings.instituteSubtitle = trimStr(patch.instituteSubtitle);
      }
      saveData(data);
      return clone(data.settings);
    },

    updateGradingScale: function (scale) {
      var check = validateGradingScale(scale);
      if (!check.valid) {
        throw new Error(check.errors[0]);
      }
      var data = loadData();
      data.settings.gradingScale = check.normalized;
      saveData(data);
      return clone(data.settings.gradingScale);
    },

    resetGradingScale: function () {
      var data = loadData();
      data.settings.gradingScale = clone(DEFAULT_GRADING_SCALE);
      saveData(data);
      return clone(data.settings.gradingScale);
    },

    // Metadata helpers
    getUniqueClasses: function () {
      var data = loadData();
      var map = {};
      data.students.forEach(function (s) { map[s.className] = true; });
      data.subjects.forEach(function (s) { map[s.className] = true; });
      data.exams.forEach(function (e) { map[e.className] = true; });
      return Object.keys(map).sort(function (a, b) {
        return a.localeCompare(b, undefined, { numeric: true });
      });
    },

    getUniqueSections: function (className) {
      var data = loadData();
      var map = {};
      data.students.forEach(function (s) {
        if (!className || normKey(s.className) === normKey(className)) {
          map[s.section] = true;
        }
      });
      return Object.keys(map).sort(function (a, b) {
        return a.localeCompare(b, undefined, { numeric: true });
      });
    },

    getUniqueSessions: function (className) {
      var data = loadData();
      var map = {};
      data.students.forEach(function (s) {
        if (!className || normKey(s.className) === normKey(className)) {
          map[s.session] = true;
        }
      });
      data.exams.forEach(function (e) {
        if (!className || normKey(e.className) === normKey(className)) {
          map[e.session] = true;
        }
      });
      return Object.keys(map).sort(function (a, b) {
        return b.localeCompare(a, undefined, { numeric: true });
      });
    },

    // Students CRUD
    getStudents: function (filters) {
      var list = clone(loadData().students);
      if (filters) {
        var cls = normKey(filters.className);
        var sec = normKey(filters.section);
        var ses = normKey(filters.session);
        var q = normKey(filters.search);
        list = list.filter(function (s) {
          if (cls && normKey(s.className) !== cls) return false;
          if (sec && normKey(s.section) !== sec) return false;
          if (ses && normKey(s.session) !== ses) return false;
          if (q) {
            var hay = [s.studentId, s.name, s.roll, s.className, s.section, s.session, s.guardianName, s.phone]
              .join(' ')
              .toLowerCase();
            if (hay.indexOf(q) === -1) return false;
          }
          return true;
        });
      }
      list.sort(function (a, b) {
        var c = a.className.localeCompare(b.className, undefined, { numeric: true });
        if (c !== 0) return c;
        var sec = a.section.localeCompare(b.section, undefined, { numeric: true });
        if (sec !== 0) return sec;
        return String(a.roll).localeCompare(String(b.roll), undefined, { numeric: true });
      });
      return list;
    },

    getStudentById: function (id) {
      var found = loadData().students.find(function (s) { return s.id === id; });
      return found ? clone(found) : null;
    },

    addStudent: function (input) {
      var data = loadData();
      var record = {
        id: generateId('stu'),
        studentId: trimStr(input.studentId),
        name: trimStr(input.name),
        roll: trimStr(String(input.roll === undefined || input.roll === null ? '' : input.roll)),
        className: trimStr(input.className),
        section: trimStr(input.section),
        session: trimStr(input.session),
        guardianName: trimStr(input.guardianName),
        phone: trimStr(input.phone),
        isSample: false,
        createdAt: new Date().toISOString()
      };
      if (!record.studentId || !record.name || !record.roll || !record.className || !record.section || !record.session) {
        throw new Error('ID, name, roll, class, section, and session are required.');
      }
      if (hasDuplicateStudentCode(data.students, record.studentId, null)) {
        throw new Error('Student ID "' + record.studentId + '" already exists.');
      }
      if (hasDuplicateRoll(data.students, record, null)) {
        throw new Error('Roll "' + record.roll + '" already exists in ' + record.className + ', Section ' + record.section + ' (' + record.session + ').');
      }
      data.students.push(record);
      saveData(data);
      return clone(record);
    },

    updateStudent: function (id, input) {
      var data = loadData();
      var idx = data.students.findIndex(function (s) { return s.id === id; });
      if (idx === -1) throw new Error('Student not found.');
      var existing = data.students[idx];
      var updated = {
        id: existing.id,
        studentId: trimStr(input.studentId),
        name: trimStr(input.name),
        roll: trimStr(String(input.roll === undefined || input.roll === null ? '' : input.roll)),
        className: trimStr(input.className),
        section: trimStr(input.section),
        session: trimStr(input.session),
        guardianName: trimStr(input.guardianName),
        phone: trimStr(input.phone),
        isSample: false,
        createdAt: existing.createdAt
      };
      if (!updated.studentId || !updated.name || !updated.roll || !updated.className || !updated.section || !updated.session) {
        throw new Error('ID, name, roll, class, section, and session are required.');
      }
      if (hasDuplicateStudentCode(data.students, updated.studentId, id)) {
        throw new Error('Student ID "' + updated.studentId + '" already exists.');
      }
      if (hasDuplicateRoll(data.students, updated, id)) {
        throw new Error('Roll "' + updated.roll + '" already exists in ' + updated.className + ', Section ' + updated.section + ' (' + updated.session + ').');
      }
      data.students[idx] = updated;
      saveData(data);
      return clone(updated);
    },

    deleteStudent: function (id) {
      var data = loadData();
      var before = data.students.length;
      data.students = data.students.filter(function (s) { return s.id !== id; });
      if (data.students.length === before) throw new Error('Student not found.');
      // Cascade delete student marks across all exams
      Object.keys(data.marks).forEach(function (examId) {
        if (data.marks[examId] && data.marks[examId][id]) {
          delete data.marks[examId][id];
        }
      });
      saveData(data);
    },

    // Subjects CRUD
    getSubjects: function (className) {
      var list = clone(loadData().subjects);
      if (className) {
        var cls = normKey(className);
        list = list.filter(function (s) { return normKey(s.className) === cls; });
      }
      list.sort(function (a, b) {
        var c = a.className.localeCompare(b.className, undefined, { numeric: true });
        if (c !== 0) return c;
        if (a.isOptional !== b.isOptional) return a.isOptional ? 1 : -1;
        return a.code.localeCompare(b.code, undefined, { numeric: true });
      });
      return list;
    },

    getSubjectById: function (id) {
      var found = loadData().subjects.find(function (s) { return s.id === id; });
      return found ? clone(found) : null;
    },

    addSubject: function (input) {
      var data = loadData();
      var fullMarks = Number(input.fullMarks);
      var passMarks = Number(input.passMarks);
      var record = {
        id: generateId('sub'),
        className: trimStr(input.className),
        code: trimStr(input.code),
        name: trimStr(input.name),
        fullMarks: fullMarks,
        passMarks: passMarks,
        isOptional: Boolean(input.isOptional),
        isSample: false
      };
      if (!record.className || !record.code || !record.name) {
        throw new Error('Class, subject code, and subject name are required.');
      }
      if (!Number.isFinite(fullMarks) || fullMarks <= 0) {
        throw new Error('Full marks must be greater than 0.');
      }
      if (!Number.isFinite(passMarks) || passMarks < 0 || passMarks > fullMarks) {
        throw new Error('Pass marks must be between 0 and full marks.');
      }
      var dup = data.subjects.some(function (s) {
        return normKey(s.className) === normKey(record.className) && normKey(s.code) === normKey(record.code);
      });
      if (dup) {
        throw new Error('Subject code "' + record.code + '" already exists in ' + record.className + '.');
      }
      data.subjects.push(record);
      saveData(data);
      return clone(record);
    },

    updateSubject: function (id, input) {
      var data = loadData();
      var idx = data.subjects.findIndex(function (s) { return s.id === id; });
      if (idx === -1) throw new Error('Subject not found.');
      var fullMarks = Number(input.fullMarks);
      var passMarks = Number(input.passMarks);
      var updated = {
        id: id,
        className: trimStr(input.className),
        code: trimStr(input.code),
        name: trimStr(input.name),
        fullMarks: fullMarks,
        passMarks: passMarks,
        isOptional: Boolean(input.isOptional),
        isSample: false
      };
      if (!updated.className || !updated.code || !updated.name) {
        throw new Error('Class, subject code, and subject name are required.');
      }
      if (!Number.isFinite(fullMarks) || fullMarks <= 0) {
        throw new Error('Full marks must be greater than 0.');
      }
      if (!Number.isFinite(passMarks) || passMarks < 0 || passMarks > fullMarks) {
        throw new Error('Pass marks must be between 0 and full marks.');
      }
      var dup = data.subjects.some(function (s) {
        return s.id !== id && normKey(s.className) === normKey(updated.className) && normKey(s.code) === normKey(updated.code);
      });
      if (dup) {
        throw new Error('Subject code "' + updated.code + '" already exists in ' + updated.className + '.');
      }
      // If fullMarks decreased below any existing mark, block to protect data integrity
      Object.keys(data.marks).forEach(function (examId) {
        var examBlock = data.marks[examId] || {};
        Object.keys(examBlock).forEach(function (stuId) {
          var cell = examBlock[stuId] && examBlock[stuId][id];
          if (cell && !cell.absent && cell.obtained !== null && cell.obtained > fullMarks) {
            throw new Error('Cannot set full marks to ' + fullMarks + ': existing mark ' + cell.obtained + ' exceeds it.');
          }
        });
      });
      data.subjects[idx] = updated;
      saveData(data);
      return clone(updated);
    },

    deleteSubject: function (id) {
      var data = loadData();
      var before = data.subjects.length;
      data.subjects = data.subjects.filter(function (s) { return s.id !== id; });
      if (data.subjects.length === before) throw new Error('Subject not found.');
      // Cascade delete marks for this subject across all exams
      Object.keys(data.marks).forEach(function (examId) {
        var examBlock = data.marks[examId];
        if (!examBlock) return;
        Object.keys(examBlock).forEach(function (stuId) {
          if (examBlock[stuId] && examBlock[stuId][id] !== undefined) {
            delete examBlock[stuId][id];
          }
        });
      });
      saveData(data);
    },

    // Exams CRUD
    getExams: function (filters) {
      var list = clone(loadData().exams);
      if (filters) {
        var cls = normKey(filters.className);
        var ses = normKey(filters.session);
        list = list.filter(function (e) {
          if (cls && normKey(e.className) !== cls) return false;
          if (ses && normKey(e.session) !== ses) return false;
          return true;
        });
      }
      list.sort(function (a, b) {
        var ses = b.session.localeCompare(a.session, undefined, { numeric: true });
        if (ses !== 0) return ses;
        var c = a.className.localeCompare(b.className, undefined, { numeric: true });
        if (c !== 0) return c;
        return a.name.localeCompare(b.name);
      });
      return list;
    },

    getExamById: function (id) {
      var found = loadData().exams.find(function (e) { return e.id === id; });
      return found ? clone(found) : null;
    },

    addExam: function (input) {
      var data = loadData();
      var record = {
        id: generateId('ex'),
        name: trimStr(input.name),
        className: trimStr(input.className),
        session: trimStr(input.session),
        date: trimStr(input.date),
        isSample: false,
        createdAt: new Date().toISOString()
      };
      if (!record.name || !record.className || !record.session) {
        throw new Error('Exam name, class, and session are required.');
      }
      var dup = data.exams.some(function (e) {
        return normKey(e.name) === normKey(record.name) &&
          normKey(e.className) === normKey(record.className) &&
          normKey(e.session) === normKey(record.session);
      });
      if (dup) {
        throw new Error('Exam "' + record.name + '" already exists for ' + record.className + ' (' + record.session + ').');
      }
      data.exams.push(record);
      saveData(data);
      return clone(record);
    },

    updateExam: function (id, input) {
      var data = loadData();
      var idx = data.exams.findIndex(function (e) { return e.id === id; });
      if (idx === -1) throw new Error('Exam not found.');
      var existing = data.exams[idx];
      var updated = {
        id: id,
        name: trimStr(input.name),
        className: trimStr(input.className),
        session: trimStr(input.session),
        date: trimStr(input.date),
        isSample: false,
        createdAt: existing.createdAt
      };
      if (!updated.name || !updated.className || !updated.session) {
        throw new Error('Exam name, class, and session are required.');
      }
      var dup = data.exams.some(function (e) {
        return e.id !== id &&
          normKey(e.name) === normKey(updated.name) &&
          normKey(e.className) === normKey(updated.className) &&
          normKey(e.session) === normKey(updated.session);
      });
      if (dup) {
        throw new Error('Exam "' + updated.name + '" already exists for ' + updated.className + ' (' + updated.session + ').');
      }
      data.exams[idx] = updated;
      saveData(data);
      return clone(updated);
    },

    deleteExam: function (id) {
      var data = loadData();
      var before = data.exams.length;
      data.exams = data.exams.filter(function (e) { return e.id !== id; });
      if (data.exams.length === before) throw new Error('Exam not found.');
      // Cascade delete exam marks block
      if (data.marks[id]) {
        delete data.marks[id];
      }
      saveData(data);
    },

    // Marks API
    getExamMarks: function (examId) {
      var data = loadData();
      return clone(data.marks[examId] || {});
    },

    saveExamMarks: function (examId, entries) {
      var data = loadData();
      var exam = data.exams.find(function (e) { return e.id === examId; });
      if (!exam) throw new Error('Exam not found.');

      var studentMap = {};
      data.students.forEach(function (s) { studentMap[s.id] = s; });
      var subjectMap = {};
      data.subjects.forEach(function (sub) { subjectMap[sub.id] = sub; });

      if (!data.marks[examId]) data.marks[examId] = {};

      entries.forEach(function (entry) {
        var stu = studentMap[entry.studentId];
        var sub = subjectMap[entry.subjectId];
        if (!stu || !sub) {
          throw new Error('Cannot save mark: student or subject does not exist.');
        }
        var absent = Boolean(entry.absent);
        var obtained = null;
        if (!absent && entry.obtained !== null && entry.obtained !== undefined && entry.obtained !== '') {
          obtained = Number(entry.obtained);
          if (!Number.isFinite(obtained) || obtained < 0 || obtained > sub.fullMarks) {
            throw new Error(stu.name + ' - ' + sub.name + ': marks must be between 0 and ' + sub.fullMarks + '.');
          }
          obtained = Math.round(obtained * 100) / 100;
        }
        if (!data.marks[examId][entry.studentId]) {
          data.marks[examId][entry.studentId] = {};
        }
        if (!absent && obtained === null) {
          delete data.marks[examId][entry.studentId][entry.subjectId];
          if (Object.keys(data.marks[examId][entry.studentId]).length === 0) {
            delete data.marks[examId][entry.studentId];
          }
        } else {
          data.marks[examId][entry.studentId][entry.subjectId] = {
            obtained: absent ? null : obtained,
            absent: absent
          };
        }
      });

      saveData(data);
    },

    countExamMarksSummary: function (examId) {
      var data = loadData();
      var exam = data.exams.find(function (e) { return e.id === examId; });
      if (!exam) return { totalStudents: 0, totalSubjects: 0, enteredCells: 0, totalCells: 0 };
      var stuList = data.students.filter(function (s) {
        return normKey(s.className) === normKey(exam.className) && normKey(s.session) === normKey(exam.session);
      });
      var subList = data.subjects.filter(function (s) {
        return normKey(s.className) === normKey(exam.className);
      });
      var examMarks = data.marks[examId] || {};
      var entered = 0;
      stuList.forEach(function (stu) {
        var row = examMarks[stu.id] || {};
        subList.forEach(function (sub) {
          var cell = row[sub.id];
          if (cell && (cell.absent || cell.obtained !== null)) {
            entered++;
          }
        });
      });
      return {
        totalStudents: stuList.length,
        totalSubjects: subList.length,
        enteredCells: entered,
        totalCells: stuList.length * subList.length
      };
    },

    // Sample Data management
    hasSampleData: function () {
      var data = loadData();
      return (
        data.students.some(function (s) { return s.isSample; }) ||
        data.subjects.some(function (s) { return s.isSample; }) ||
        data.exams.some(function (e) { return e.isSample; })
      );
    },

    seedSampleData: function () {
      var data = loadData();
      var sample = buildSampleData();
      var added = { students: 0, subjects: 0, exams: 0 };

      var existingSubIds = {};
      data.subjects.forEach(function (s) { existingSubIds[s.id] = true; });
      sample.subjects.forEach(function (sub) {
        var conflict = data.subjects.some(function (e) {
          return e.id === sub.id || (normKey(e.className) === normKey(sub.className) && normKey(e.code) === normKey(sub.code));
        });
        if (!conflict) {
          data.subjects.push(sub);
          existingSubIds[sub.id] = true;
          added.subjects++;
        }
      });

      var existingStuIds = {};
      data.students.forEach(function (s) { existingStuIds[s.id] = true; });
      sample.students.forEach(function (stu) {
        var conflict = data.students.some(function (e) {
          return e.id === stu.id || normKey(e.studentId) === normKey(stu.studentId);
        }) || hasDuplicateRoll(data.students, stu, null);
        if (!conflict) {
          data.students.push(stu);
          existingStuIds[stu.id] = true;
          added.students++;
        }
      });

      var existingExIds = {};
      data.exams.forEach(function (e) { existingExIds[e.id] = true; });
      sample.exams.forEach(function (ex) {
        var conflict = data.exams.some(function (e) {
          return e.id === ex.id || (
            normKey(e.name) === normKey(ex.name) &&
            normKey(e.className) === normKey(ex.className) &&
            normKey(e.session) === normKey(ex.session)
          );
        });
        if (!conflict) {
          data.exams.push(ex);
          existingExIds[ex.id] = true;
          added.exams++;
        }
      });

      Object.keys(sample.marks).forEach(function (exId) {
        if (!existingExIds[exId]) return;
        if (!data.marks[exId]) data.marks[exId] = {};
        var exBlock = sample.marks[exId];
        Object.keys(exBlock).forEach(function (stuId) {
          if (!existingStuIds[stuId]) return;
          if (!data.marks[exId][stuId]) data.marks[exId][stuId] = {};
          var stuBlock = exBlock[stuId];
          Object.keys(stuBlock).forEach(function (subId) {
            if (!existingSubIds[subId]) return;
            if (!data.marks[exId][stuId][subId]) {
              data.marks[exId][stuId][subId] = stuBlock[subId];
            }
          });
        });
      });

      saveData(data);
      return added;
    },

    clearSampleData: function () {
      var data = loadData();
      var removedStuIds = {};
      var removedSubIds = {};
      var removedExIds = {};

      data.students = data.students.filter(function (s) {
        if (s.isSample) { removedStuIds[s.id] = true; return false; }
        return true;
      });
      data.subjects = data.subjects.filter(function (s) {
        if (s.isSample) { removedSubIds[s.id] = true; return false; }
        return true;
      });
      data.exams = data.exams.filter(function (e) {
        if (e.isSample) { removedExIds[e.id] = true; return false; }
        return true;
      });

      Object.keys(data.marks).forEach(function (exId) {
        if (removedExIds[exId]) {
          delete data.marks[exId];
          return;
        }
        var exBlock = data.marks[exId];
        Object.keys(exBlock).forEach(function (stuId) {
          if (removedStuIds[stuId]) {
            delete exBlock[stuId];
            return;
          }
          var stuBlock = exBlock[stuId];
          Object.keys(stuBlock).forEach(function (subId) {
            if (removedSubIds[subId]) {
              delete stuBlock[subId];
            }
          });
        });
      });

      saveData(data);
      return {
        students: Object.keys(removedStuIds).length,
        subjects: Object.keys(removedSubIds).length,
        exams: Object.keys(removedExIds).length
      };
    },

    // Backup / Restore / Reset
    exportBackupJSON: function () {
      return JSON.stringify(loadData(), null, 2);
    },

    validateBackupText: function (jsonText) {
      var parsed;
      try {
        parsed = JSON.parse(jsonText);
      } catch (err) {
        return { valid: false, errors: ['Invalid JSON syntax: ' + err.message], summary: null, normalized: null };
      }
      return validateBackupData(parsed);
    },

    restoreBackupData: function (normalized) {
      var recheck = validateBackupData(normalized);
      if (!recheck.valid) {
        throw new Error('Cannot restore invalid backup: ' + recheck.errors[0]);
      }
      saveData(recheck.normalized);
    },

    resetAllData: function () {
      var current = loadData();
      var fresh = createEmptyData(current.settings);
      saveData(fresh);
    },

    // Stats helper for Dashboard
    getCounts: function () {
      var data = loadData();
      var classes = storage.getUniqueClasses();
      return {
        students: data.students.length,
        classes: classes.length,
        subjects: data.subjects.length,
        exams: data.exams.length
      };
    }
  };

  SRMS.storage = storage;
})(window);
