import numpy as np
import re

detail = 300 # -> 1500 points
scaleFactor = 50

def read_svg_file(file_path):
    """Read the SVG file content."""
    with open(file_path, 'r') as file:
        svg_content = file.read()
    return svg_content

def extract_all_path_data(svg_content):
    """Extract all path data from the SVG content."""
    path_data = []
    # Find all path data in the SVG file
    matches = re.findall(r'<path[^>]*d="([^"]+)"', svg_content)
    for match in matches:
        path_data.append(match)
    if not path_data:
        raise ValueError("No path data found in the SVG file")
    return path_data

def parse_svg_path(path_data):
    """Convert path data string to SVGPath object."""
    from svgpathtools import parse_path
    paths = []
    for data in path_data:
        path = parse_path(data)
        paths.append(path)
    return paths

def path_to_points(paths, detail):
    """Convert list of SVGPath objects to a list of points."""
    points = []
    for path in paths:
        for segment in path:
            for t in np.linspace(0, 1, detail):
                point = segment.point(t)
                points.append((point.real, point.imag))
    return points

def center_points(points):
    """Center the points around the origin."""
    xs, ys = zip(*points)
    cx, cy = np.mean(xs), np.mean(ys)
    centered_points = [(x - cx, y - cy) for x, y in points]
    return centered_points

def create_drawing_array(points):
    """Create the drawing array in the desired format."""
    drawing_array = [{'x': x, 'y': y} for x, y in points]
    return drawing_array

def write_drawing_array(file_path, drawing_array):
    """Write the drawing array to a JavaScript file."""
    with open(file_path, 'w') as file:
        file.write('let drawing = [\n')
        for point in drawing_array:
            file.write(f'    {{ x: {point["x"] * scaleFactor}, y: {point["y"] * scaleFactor} }},\n')
        file.write('];')

def main():
    input_svg_file = r'C:\Users\nmdas\OneDrive\Desktop\code\projects\fourier\assets\infinity.svg'
    output_js_file = r'C:\Users\nmdas\OneDrive\Desktop\code\projects\fourier\assets\drawing-array.js'
    
    try:
        svg_content = read_svg_file(input_svg_file)
        print("SVG content read successfully.")
    except FileNotFoundError:
        print(f"File '{input_svg_file}' not found. Please check the file path.")
        return
    
    try:
        all_path_data = extract_all_path_data(svg_content)
        if all_path_data:
            print(f"Extracted path data from {len(all_path_data)} path(s).")
        else:
            print("No path data found.")
            return
    except ValueError as e:
        print(f"Error extracting path data: {e}")
        return
    
    try:
        paths = parse_svg_path(all_path_data)
        print(f"Parsed {len(paths)} path(s).")
    except Exception as e:
        print(f"Error parsing SVG path data: {e}")
        return
    
    try:
        points = path_to_points(paths, detail)
        print(f"Generated {len(points)} points.")
    except Exception as e:
        print(f"Error converting path to points: {e}")
        return
    
    centered_points = center_points(points)
    drawing_array = create_drawing_array(centered_points)
    
    try:
        write_drawing_array(output_js_file, drawing_array)
        print(f'Drawing array written to {output_js_file}')
    except Exception as e:
        print(f"Error writing to JavaScript file: {e}")

if __name__ == '__main__':
    main()
