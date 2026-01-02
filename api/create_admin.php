<?php 
require "auth_check.php";
require_once "config.php";


if ($_SERVER["REQUEST_METHOD"] === "OPTIONS") {
    http_response_code(200);
    exit;
}

// Read POST values safely
$user_name           = isset($_POST["user_name"]) ? trim($_POST["user_name"]) : "";
$password_plain      = isset($_POST["password"]) ? trim($_POST["password"]) : "";
$name                = isset($_POST["name"]) ? trim($_POST["name"]) : "";
$access_level        = isset($_POST["access_level"]) ? intval($_POST["access_level"]) : 0;
$governorate_access  = isset($_POST["governorate_access"]) ? trim($_POST["governorate_access"]) : ""; 
// governorate_access formats:
// - "all"  (all governorates)
// - "1,2,8" (selected governorate IDs)

// -------- VALIDATION --------
if ($user_name === "" || $password_plain === "" || $name === "") {
    echo json_encode([
        "status" => false,
        "message" => "جميع الحقول مطلوبة!"
    ]);
    exit;
}

// Check if username already exists (use prepared statement)
$stmtCheck = $conn->prepare("SELECT id FROM users WHERE user_name = ? AND is_deleted = 0 LIMIT 1");
$stmtCheck->bind_param("s", $user_name);
$stmtCheck->execute();
$resCheck = $stmtCheck->get_result();

if ($resCheck->num_rows > 0) {
    echo json_encode([
        "status" => false,
        "message" => "اسم المستخدم موجود مسبقاً!"
    ]);
    exit;
}

// -------- HASH PASSWORD --------
$password_hashed = password_hash($password_plain, PASSWORD_BCRYPT);

// Helper: parse CSV ids from governorate_access
function parseGovIdsFromCsv($csv) {
    $csv = trim((string)$csv);
    if ($csv === "" || strtolower($csv) === "all" || $csv === "*") return [];
    $parts = explode(",", $csv);
    $ids = [];
    foreach ($parts as $p) {
        $n = (int)trim($p);
        if ($n > 0) $ids[] = $n;
    }
    return array_values(array_unique($ids));
}

try {
    $conn->begin_transaction();

    // -------- INSERT INTO users (prepared) --------
    $stmtIns = $conn->prepare("
        INSERT INTO users (user_name, password, name, access_level, governorate_access, is_deleted)
        VALUES (?, ?, ?, ?, ?, 0)
    ");
    $stmtIns->bind_param("sssis", $user_name, $password_hashed, $name, $access_level, $governorate_access);

    if (!$stmtIns->execute()) {
        throw new Exception("Database error (users insert): " . $conn->error);
    }

    $newUserId = (int)$conn->insert_id;
    $useridStr = (string)$newUserId; // user_action.userid is varchar

    // -------- UPDATE user_action (action='governorate') --------
    // 1) delete old rows (safety)
    $stmtDel = $conn->prepare("DELETE FROM user_action WHERE userid = ? AND action = 'governorate'");
    $stmtDel->bind_param("s", $useridStr);
    if (!$stmtDel->execute()) {
        throw new Exception("Database error (user_action delete): " . $conn->error);
    }

    // 2) insert permissions
    $ga = trim($governorate_access);
    if ($ga === "" || strtolower($ga) === "none") {
        // no governorate access -> insert nothing (user will see nothing)
        // if you want to force at least one governorate, you can throw exception here
    } else if (strtolower($ga) === "all" || $ga === "*") {
        // ONE row for ALL
        $stmtUA = $conn->prepare("INSERT INTO user_action (userid, action, access) VALUES (?, 'governorate', 'all')");
        $stmtUA->bind_param("s", $useridStr);
        if (!$stmtUA->execute()) {
            throw new Exception("Database error (user_action insert all): " . $conn->error);
        }
    } else {
        // MULTI rows for selected governorates (IDs stored in access)
        $ids = parseGovIdsFromCsv($ga);

        if (count($ids) > 0) {
            $stmtUA = $conn->prepare("INSERT INTO user_action (userid, action, access) VALUES (?, 'governorate', ?)");
            foreach ($ids as $gid) {
                $gidStr = (string)$gid;
                $stmtUA->bind_param("ss", $useridStr, $gidStr);
                if (!$stmtUA->execute()) {
                    throw new Exception("Database error (user_action insert gov): " . $conn->error);
                }
            }
        }
    }

    $conn->commit();

    echo json_encode([
        "status" => true,
        "message" => "تم إنشاء المستخدم بنجاح!",
        "new_user_id" => $newUserId
    ]);
    exit;

} catch (Exception $e) {
    $conn->rollback();
    echo json_encode([
        "status" => false,
        "message" => $e->getMessage()
    ]);
    exit;
}
?>
