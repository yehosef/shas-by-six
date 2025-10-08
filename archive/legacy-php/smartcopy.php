<?php
$base_dir = "/Volumes/code/work/shasbysix";
$save_dir = $base_dir.'/project/data';
$sefaria_books = "/Sefaria-Export/cltk-full/Talmud/Bavli";

$gemara_pattern = "/Seder*/*/Hebrew/merged.json";
$rashi_pattern = "/Commentary/Rashi/Seder*/*/Hebrew/merged.json";
$tosfos_pattern = "/Commentary/Tosafot/Seder*/*/Hebrew/merged.json";
$g_glob = glob($base_dir . $sefaria_books . $gemara_pattern);


$r_glob = glob($base_dir . $sefaria_books . $rashi_pattern);
$t_glob = glob($base_dir . $sefaria_books . $tosfos_pattern);

$globs = array_merge($g_glob,$r_glob,$t_glob);
foreach ($globs as $filename) {
    list($text_type, $tractate_name) = tractate_info($filename);
    $tractate_name = str_replace(' ','_',$tractate_name);
    $new_filename =  $save_dir.'/'.$tractate_name.$text_type.'.json';
    echo "copy {$filename} {$new_filename}\n";
    copy($filename, $new_filename);

}

function tractate_info($filename)
{
    $path = explode('/', $filename);
    $offset = count($path) - 3;
    $tractate_path = $path[$offset];
    if (strpos($tractate_path, ' on ')) {
        list($type_str, $tractate) = explode(' on ', $tractate_path);
        $type = '-'.$type_str;

    } else {
        $type = '';
        $tractate = $tractate_path;
    }
    return [$type, $tractate];

}

